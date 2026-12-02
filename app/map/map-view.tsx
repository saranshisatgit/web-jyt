'use client'

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import Map, {
  Marker,
  NavigationControl,
  type MapRef,
} from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import {
  getPersons,
  getWeavers,
  getCensusStats,
  submitPersonContact,
  submitWeaverContact,
} from './actions'
import type {
  MapPerson,
  MapWeaver,
  WeaverFacetFilters,
  CensusStats,
} from './types'

const MAPBOX_TOKEN =
  process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || 'YOUR_MAPBOX_ACCESS_TOKEN'

type Bucket = 'all' | 'partner' | 'tailor' | 'designer' | 'weaver' | 'other'
type ItemBucket = Exclude<Bucket, 'all'>

const BUCKET_LABELS: Record<Bucket, string> = {
  all: 'All',
  partner: 'Partners',
  tailor: 'Tailors',
  designer: 'Designers',
  weaver: 'Weavers',
  other: 'Other',
}

const BUCKET_COLORS: Record<Bucket, string> = {
  all: 'var(--accent-deep)',
  partner: 'var(--accent-deep)',
  tailor: 'oklch(0.55 0.10 35)',
  designer: 'oklch(0.50 0 0)',
  weaver: 'oklch(0.55 0.13 150)',
  other: 'oklch(0.50 0.02 210)',
}

/**
 * Unified display record for the map. Persons (from the Medusa persons
 * API) and weavers (from the masked census P2P core) are normalized into
 * this shape so the list, markers, and side panel can treat them
 * uniformly. `kind` drives the few behavioural differences (contact form
 * only for persons; meta keys differ).
 */
interface MapItem {
  id: string
  kind: 'person' | 'weaver'
  personId?: string
  name: string
  latitude: number | null
  longitude: number | null
  city: string | null
  bucket: ItemBucket
  meta: Array<[string, string | number | boolean]>
}

// Classify a person into one of the four person buckets. Reads from
// person_type.name first (the typed field) and falls back to
// public_metadata.tags / public_metadata.person_types — the data is
// inconsistent because rows were created over a long time across
// multiple flows.
const bucketForPerson = (person: MapPerson): ItemBucket => {
  const tokens: string[] = []
  if (person.person_type?.name) tokens.push(person.person_type.name)
  const meta = person.public_metadata
  if (meta) {
    for (const key of ['tags', 'person_types', 'level']) {
      const v = meta[key]
      if (typeof v === 'string') tokens.push(v)
    }
  }
  const joined = tokens.join(' ').toLowerCase()
  if (!joined) return 'other'
  if (joined.includes('partner')) return 'partner'
  if (joined.includes('tailor')) return 'tailor'
  if (joined.includes('designer')) return 'designer'
  return 'other'
}

const fullName = (p: MapPerson) =>
  `${p.first_name} ${p.last_name && p.last_name !== 'null' ? p.last_name : ''}`.trim()

// Fields surfaced in the side panel for a census weaver. Pulled from the
// masked record bag; absent/blank values are skipped at render time.
const WEAVER_META_KEYS = [
  'census_id', 'village', 'block', 'district', 'state', 'gender', 'age',
  'religion', 'social_group', 'education', 'rural_urban', 'household_type',
  'dwelling_type', 'ownership_type', 'electricity', 'own_looms',
  'total_looms_owned', 'pit_loom_count', 'frame_loom_count', 'natural_dye_used',
  'monthly_income', 'handloom_income', 'avg_production_meters',
  'intricacy_level',
] as const

const personToItem = (p: MapPerson): MapItem => {
  const a = p.addresses?.[0]
  const hasCoords =
    !!a && Number.isFinite(a.latitude) && Number.isFinite(a.longitude)
  const meta: Array<[string, string | number | boolean]> = []
  if (p.public_metadata) {
    for (const [k, v] of Object.entries(p.public_metadata)) {
      if (
        v != null &&
        String(v).trim() !== '' &&
        !['first_name', 'last_name'].includes(k)
      ) {
        meta.push([k, v])
      }
    }
  }
  return {
    id: `person:${p.id}`,
    kind: 'person',
    personId: p.id,
    name: fullName(p) || 'Untitled',
    latitude: hasCoords ? (a!.latitude as number) : null,
    longitude: hasCoords ? (a!.longitude as number) : null,
    city: a?.city ?? null,
    bucket: bucketForPerson(p),
    meta,
  }
}

const weaverToItem = (w: MapWeaver): MapItem | null => {
  // The scraper captures Latitude/Longitude from the source portal but the fast
  // parser leaves them in the raw `survey` bag rather than promoting them to the
  // typed top-level fields — so fall back to survey.{Latitude,Longitude}. Bound
  // to India's envelope so a 0/0 or malformed value is dropped rather than
  // plotted in the ocean.
  const survey =
    w.survey && typeof w.survey === 'object' ? (w.survey as Record<string, unknown>) : null
  const lat = Number(w.latitude ?? survey?.Latitude ?? survey?.latitude)
  const lng = Number(w.longitude ?? survey?.Longitude ?? survey?.longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat < 6 || lat > 38 || lng < 68 || lng > 98) return null
  const meta: Array<[string, string | number | boolean]> = []
  for (const k of WEAVER_META_KEYS) {
    const v = w[k]
    if (v != null && String(v).trim() !== '') meta.push([k, v as string | number | boolean])
  }
  const city = w.village || w.block || w.district || w.state || null
  // Weaver names are public (the reader promotes survey.Name → the typed `name`
  // field; contact/identity values like phone + Aadhaar/PAN stay masked or show
  // only as verified flags). Label the pin by name when present, falling back to
  // place (then census id) for the older records that carry no promoted name yet.
  const label =
    (w.name && String(w.name).trim()) ||
    (city ? `Weaver · ${city}` : `Weaver #${w.census_id}`)
  return {
    id: `weaver:${w.census_id}`,
    kind: 'weaver',
    name: label,
    latitude: lat,
    longitude: lng,
    city,
    bucket: 'weaver',
    meta,
  }
}

// Census weavers have no backend text search, so the loaded set is
// filtered client-side across the human-readable location/name fields.
const weaverMatchesSearch = (w: MapWeaver, q: string): boolean => {
  if (!q.trim()) return true
  const hay =
    [w.name, w.village, w.block, w.district, w.state, String(w.census_id ?? '')]
      .filter((x) => x != null && String(x).trim() !== '')
      .join(' ')
      .toLowerCase()
  return hay.includes(q.trim().toLowerCase())
}

type ContactState =
  | { phase: 'idle' }
  | { phase: 'submitting' }
  | { phase: 'error'; message: string }
  | {
      phase: 'done'
      contact: { name: string; email: string | null; phone: string | null }
    }

type WeaverContactState =
  | { phase: 'idle' }
  | { phase: 'submitting' }
  | { phase: 'error'; message: string }
  | { phase: 'done' }

interface MapViewProps {
  initialPersons: MapPerson[]
  initialWeavers?: MapWeaver[]
}

// Small page so the first pins paint fast (each census row is a slow hydrate on
// the free reader node) and "Load more" surfaces early — the user pulls more on
// demand instead of waiting on a big blocking page.
const WEAVER_PAGE = 10

const MapView = ({ initialPersons, initialWeavers = [] }: MapViewProps) => {
  const [persons, setPersons] = useState<MapPerson[]>(initialPersons)
  const [weavers, setWeavers] = useState<MapWeaver[]>(initialWeavers)
  const [searchInput, setSearchInput] = useState('')
  const [activeBucket, setActiveBucket] = useState<Bucket>('all')
  const [isLoading, setIsLoading] = useState(false)
  const [selected, setSelected] = useState<MapItem | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [contactOpen, setContactOpen] = useState(false)
  const [contact, setContact] = useState<ContactState>({ phase: 'idle' })
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })

  // Weaver contact state (separate from person contact so the two flows
  // don't interfere when the user flips between a person and a weaver).
  const [weaverContactOpen, setWeaverContactOpen] = useState(false)
  const [weaverContact, setWeaverContact] = useState<WeaverContactState>({ phase: 'idle' })
  const [weaverForm, setWeaverForm] = useState({ name: '', email: '', phone: '', message: '' })

  // Census weaver browse state. Facets drive the indexed (scale-safe) query;
  // the cursor powers page navigation and count is the exact total for the facet.
  const [facets, setFacets] = useState<WeaverFacetFilters>({})
  const [stats, setStats] = useState<CensusStats>({})
  const [weaverCursor, setWeaverCursor] = useState<string | null>(null)
  const [weaverCount, setWeaverCount] = useState(0)
  const [weaverEstimated, setWeaverEstimated] = useState(false)
  const [weaverLoading, setWeaverLoading] = useState(false)

  // Page-by-page pagination. Instead of "Load more" (append), we page
  // through the corpus: currentPage tracks the page number, cursorHistory
  // stores the opaque cursors so we can go back to a previous page.
  const [currentPage, setCurrentPage] = useState(1)
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([null])
  const totalPages = weaverCount > 0 ? Math.ceil(weaverCount / WEAVER_PAGE) : 0

  // Only the INDEXED facets go to the server. The reader indexes state,
  // state|district, and gender each on their own — but has NO state×gender
  // composite index, so pairing gender with a state falls to an in-memory
  // residual scan that times out at million-scale. So gender is sent to the
  // server only when it is the SOLE facet (gender-alone is indexed + fast);
  // once a state/district is chosen the browse stays hierarchical (state →
  // district, both indexed) and gender is applied client-side over the loaded
  // page instead — same as text search. `after` cursors are only used while
  // the server facet set is unchanged, so mixing in a client gender filter is safe.
  const serverFacets = useMemo<WeaverFacetFilters>(
    () =>
      facets.state || facets.district
        ? { state: facets.state, district: facets.district }
        : { gender: facets.gender },
    [facets]
  )

  const mapRef = useRef<MapRef | null>(null)
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Auto-fit runs once per deliberate browse (facet/filter change), keyed here.
  // Any later positioned change with the SAME key (a slow weaver load resolving,
  // a "Load more" append, a hover re-render) is left alone so it never fights the
  // user's manual pan/zoom.
  const fitKeyRef = useRef<string>('')

  // Debounced refetch for persons. Hits the backend `q` param so the
  // search runs server-side across all 600+ persons, not just the slice
  // we've already loaded into memory. Weavers have no server-side text
  // search, so they are filtered client-side from the loaded set (see
  // visibleItems).
  useEffect(() => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    searchTimerRef.current = setTimeout(async () => {
      setIsLoading(true)
      const data = await getPersons({ limit: 100, offset: 0, q: searchInput })
      setPersons(data)
      setIsLoading(false)
    }, 300)
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    }
  }, [searchInput])

  // Load the pre-computed census aggregates once (O(1) on the reader) to
  // populate the facet selectors with real, counted values. Never blocks the
  // map; on failure the selectors simply stay empty and the teaser load stands.
  useEffect(() => {
    let cancelled = false
    getCensusStats().then((s) => {
      if (!cancelled) setStats(s)
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Load the first page of weavers whenever the facets change (and once on
  // mount with no facet = a cheap "teaser" page). Kept off the SSR path — the
  // census reader can be slow / 503 while replicating, so persons render
  // immediately and weavers layer in when this resolves. Resets the cursor and
  // count for the new facet set. On failure getWeavers returns an empty page,
  // leaving the persons-only map intact.
  useEffect(() => {
    if (initialWeavers.length > 0) return
    let cancelled = false
    setWeaverLoading(true)
    setCurrentPage(1)
    setCursorHistory([null])
    getWeavers({ filters: serverFacets, limit: WEAVER_PAGE }).then((page) => {
      if (cancelled) return
      setWeavers(page.weavers)
      setWeaverCursor(page.next)
      setWeaverCount(page.count)
      setWeaverEstimated(page.estimated)
      setWeaverLoading(false)
    })
    return () => {
      cancelled = true
    }
    // Depend on serverFacets ONLY. `initialWeavers` defaults to a fresh [] each
    // render, so including it re-fired this effect every render → an endless
    // reload loop (the spinner never stopped). It's read once for the guard.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverFacets])

  // Navigate to the next page. Saves the current cursor so we can go back,
  // then fetches the next page and REPLACES (not appends) the weavers list.
  const goToNextPage = useCallback(() => {
    if (!weaverCursor || weaverLoading) return
    setWeaverLoading(true)
    getWeavers({ filters: serverFacets, after: weaverCursor, limit: WEAVER_PAGE }).then((page) => {
      setWeavers(page.weavers)
      setWeaverCursor(page.next)
      setCursorHistory((prev) => [...prev, weaverCursor])
      setCurrentPage((p) => p + 1)
      if (page.count) setWeaverCount(page.count)
      setWeaverLoading(false)
    })
  }, [weaverCursor, weaverLoading, serverFacets])

  // Navigate to the previous page. Pops the cursor history to find the
  // cursor that was used to load the current page's predecessor, then
  // re-fetches that page.
  const goToPrevPage = useCallback(() => {
    if (currentPage <= 1 || weaverLoading) return
    const prevCursor = cursorHistory.length >= 2 ? cursorHistory[cursorHistory.length - 2] : null
    setWeaverLoading(true)
    getWeavers({
      filters: serverFacets,
      after: prevCursor || undefined,
      limit: WEAVER_PAGE,
    }).then((page) => {
      setWeavers(page.weavers)
      setWeaverCursor(page.next)
      setCursorHistory((prev) => prev.slice(0, -1))
      setCurrentPage((p) => p - 1)
      if (page.count) setWeaverCount(page.count)
      setWeaverLoading(false)
    })
  }, [currentPage, weaverLoading, cursorHistory, serverFacets])

  // Facet setters. Changing state clears any district (districts are
  // state-scoped); empty string means "clear this facet".
  const setStateFacet = useCallback((state: string) => {
    setFacets((prev) => ({ ...prev, state: state || undefined, district: undefined }))
  }, [])
  const setDistrictFacet = useCallback((district: string) => {
    setFacets((prev) => ({ ...prev, district: district || undefined }))
  }, [])
  const setGenderFacet = useCallback((gender: string) => {
    setFacets((prev) => ({ ...prev, gender: gender || undefined }))
  }, [])

  // Facet selector options, derived from the census aggregates. State/gender
  // are top-level dims; districts are keyed `state|district`, so scope them to
  // the chosen state. Labels carry the head-count (suppressed cells are null).
  const stateOptions = useMemo(
    () =>
      Object.entries(stats.state || {})
        .filter(([, n]) => n != null)
        .sort((a, b) => a[0].localeCompare(b[0])),
    [stats]
  )
  const districtOptions = useMemo(() => {
    if (!facets.state) return []
    const prefix = `${facets.state}|`
    return Object.entries(stats.district || {})
      .filter(([k, n]) => n != null && k.startsWith(prefix))
      .map(([k, n]) => [k.slice(prefix.length), n] as [string, number | null])
      .sort((a, b) => a[0].localeCompare(b[0]))
  }, [stats, facets.state])
  const genderOptions = useMemo(
    () =>
      Object.entries(stats.gender || {})
        .filter(([, n]) => n != null)
        .sort((a, b) => a[0].localeCompare(b[0])),
    [stats]
  )
  const hasFacets = !!(facets.state || facets.district || facets.gender)

  // Union of persons + weavers, narrowed by the active bucket and (for
  // weavers only) the search text. Persons are already narrowed by the
  // debounced server-side refetch above.
  const visibleItems = useMemo(() => {
    const personItems = persons.map(personToItem)
    const weaverItems = weavers
      .filter((w) => weaverMatchesSearch(w, searchInput))
      // Gender is filtered client-side whenever a state/district is also chosen
      // (the server query drops it — no composite index; see serverFacets). A
      // no-op for the gender-alone case, which the server already filtered.
      .filter((w) => !facets.gender || w.gender === facets.gender)
      .map(weaverToItem)
      .filter((x): x is MapItem => x !== null)
    let items = [...personItems, ...weaverItems]
    if (activeBucket !== 'all') items = items.filter((i) => i.bucket === activeBucket)
    return items
  }, [persons, weavers, searchInput, activeBucket, facets.gender])

  const positioned = useMemo(
    () =>
      visibleItems.filter(
        (i) => i.latitude != null && i.longitude != null
      ) as MapItem[],
    [visibleItems]
  )

  // Fit-to-bounds whenever the visible set changes meaningfully. Skip
  // when a person is selected so we don't tug the viewport away from
  // the user's focus.
  useEffect(() => {
    if (selected) return
    // Fit only on a deliberate new browse (facet/filter change). A positioned
    // change with the same facet key — a slow census page resolving, a "Load
    // more" append, a hover re-render — must NOT refit, or it yanks the viewport
    // back after the user has panned ("the map won't stay put").
    const fitKey = JSON.stringify(facets)
    if (fitKey === fitKeyRef.current) return
    const map = mapRef.current?.getMap()

    // A census facet filters WEAVERS only — persons (the artisan network, spread
    // across continents) stay on the map. So fit to the weaver pins alone when a
    // facet is active, or the centroid drifts to an off-location (mid-ocean)
    // between the global persons and the state's weavers.
    const facetActive = !!(facets.state || facets.district || facets.gender)
    const pins = facetActive
      ? positioned.filter((p) => p.kind === 'weaver')
      : positioned
    if (!map || pins.length === 0) return
    fitKeyRef.current = fitKey

    // Centroid of the relevant pins.
    let sumLng = 0, sumLat = 0
    for (const i of pins) {
      sumLng += i.longitude as number
      sumLat += i.latitude as number
    }
    const center: [number, number] = [sumLng / pins.length, sumLat / pins.length]

    // When a state/district is picked, DON'T fitBounds the sample: census ids are
    // contiguous by survey location, so a state's first page all sits in one
    // village (~1 km) and fitBounds would zoom to street level. Instead center on
    // the loaded pins at a zoom that frames the selected geography.
    if (facets.state) {
      map.easeTo({ center, zoom: facets.district ? 8.5 : 6, duration: 700 })
      return
    }

    if (pins.length === 1) {
      map.easeTo({ center, zoom: 6, duration: 600 })
      return
    }

    // No state facet (all view) → frame the whole spread of pins.
    let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity
    for (const i of pins) {
      const lng = i.longitude as number
      const lat = i.latitude as number
      if (lng < minLng) minLng = lng
      if (lng > maxLng) maxLng = lng
      if (lat < minLat) minLat = lat
      if (lat > maxLat) maxLat = lat
    }
    map.fitBounds(
      [
        [minLng, minLat],
        [maxLng, maxLat],
      ],
      { padding: { top: 60, bottom: 60, left: 360, right: 60 }, duration: 600, maxZoom: 7 }
    )
    // `facets` is read via closure, NOT a dep: this must fire when the new pins
    // LAND (positioned change), not the instant a facet flips (pins still stale).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [positioned, selected])

  // Fly-to on selection.
  const onSelect = useCallback((item: MapItem) => {
    setSelected(item)
    setContactOpen(false)
    setContact({ phase: 'idle' })
    const map = mapRef.current?.getMap()
    if (map && item.latitude != null && item.longitude != null) {
      map.flyTo({ center: [item.longitude, item.latitude], zoom: 8, duration: 700 })
    }
  }, [])

  const onCloseSelected = useCallback(() => {
    setSelected(null)
    setContactOpen(false)
    setContact({ phase: 'idle' })
    setForm({ name: '', email: '', phone: '', message: '' })
    setWeaverContactOpen(false)
    setWeaverContact({ phase: 'idle' })
    setWeaverForm({ name: '', email: '', phone: '', message: '' })
  }, [])

  const onSubmitContact = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selected || !selected.personId) return
    setContact({ phase: 'submitting' })
    const result = await submitPersonContact({
      personId: selected.personId,
      name: form.name,
      email: form.email,
      phone: form.phone,
      message: form.message,
    })
    if (result.ok && result.contact) {
      setContact({ phase: 'done', contact: result.contact })
    } else {
      setContact({ phase: 'error', message: result.error || 'Something went wrong' })
    }
  }

  const onSubmitWeaverContact = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selected || selected.kind !== 'weaver') return
    setWeaverContact({ phase: 'submitting' })
    // Extract census_id from the item id ("weaver:624940" → "624940")
    const censusId = selected.id.replace('weaver:', '')
    // Find the original weaver record for location fields
    const weaver = weavers.find((w) => String(w.census_id) === censusId)
    const result = await submitWeaverContact({
      censusId,
      weaverName: selected.name,
      village: weaver?.village ?? null,
      district: weaver?.district ?? null,
      state: weaver?.state ?? null,
      name: weaverForm.name,
      email: weaverForm.email,
      phone: weaverForm.phone,
      message: weaverForm.message,
    })
    if (result.ok) {
      setWeaverContact({ phase: 'done' })
    } else {
      setWeaverContact({ phase: 'error', message: result.error || 'Something went wrong' })
    }
  }

  const resultWord = (n: number) => (n === 1 ? 'result' : 'results')
  const fmtCount = (n: number | null) => (n == null ? '—' : n.toLocaleString())

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Left rail: search, filter chips, item list */}
      <div style={leftRailStyle}>
        <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--rule)' }}>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search makers & weavers…"
            aria-label="Search makers and weavers"
            style={searchInputStyle}
          />
          <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
            {(Object.keys(BUCKET_LABELS) as Bucket[]).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setActiveBucket(b)}
                style={chipStyle(activeBucket === b, BUCKET_COLORS[b])}
              >
                <span style={{ ...dotStyle, background: BUCKET_COLORS[b] }} />
                {BUCKET_LABELS[b]}
              </button>
            ))}
          </div>
          {(activeBucket === 'all' || activeBucket === 'weaver') && (
            <div style={facetWrapStyle}>
              <div style={facetLabelStyle}>Census weavers</div>
              <select
                aria-label="Filter weavers by state"
                value={facets.state || ''}
                onChange={(e) => setStateFacet(e.target.value)}
                style={selectStyle}
              >
                <option value="">All states</option>
                {stateOptions.map(([name, n]) => (
                  <option key={name} value={name}>
                    {name} ({fmtCount(n)})
                  </option>
                ))}
              </select>
              {facets.state && districtOptions.length > 0 && (
                <select
                  aria-label="Filter weavers by district"
                  value={facets.district || ''}
                  onChange={(e) => setDistrictFacet(e.target.value)}
                  style={{ ...selectStyle, marginTop: 6 }}
                >
                  <option value="">All districts</option>
                  {districtOptions.map(([name, n]) => (
                    <option key={name} value={name}>
                      {name} ({fmtCount(n)})
                    </option>
                  ))}
                </select>
              )}
              {genderOptions.length > 0 && (
                <select
                  aria-label="Filter weavers by gender"
                  value={facets.gender || ''}
                  onChange={(e) => setGenderFacet(e.target.value)}
                  style={{ ...selectStyle, marginTop: 6 }}
                >
                  <option value="">Any gender</option>
                  {genderOptions.map(([name, n]) => (
                    <option key={name} value={name}>
                      {name} ({fmtCount(n)})
                    </option>
                  ))}
                </select>
              )}
              {(hasFacets || weaverCount > 0) && (
                <div style={facetMetaStyle}>
                  {`${weavers.length.toLocaleString()} on this page${
                    weaverCount
                      ? ` of ${weaverEstimated ? '≈' : ''}${weaverCount.toLocaleString()} total`
                      : ''
                  }${hasFacets ? '' : ' — pick a state to page through more'}`}
                </div>
              )}
            </div>
          )}

          <div style={{
            display: 'flex', justifyContent: 'space-between',
            fontSize: 12, color: 'var(--ink-mute)', marginTop: 10,
          }}>
            <span>
              {isLoading
                ? 'Searching…'
                : `${visibleItems.length} ${resultWord(visibleItems.length)}`}
            </span>
            {(searchInput || activeBucket !== 'all' || hasFacets) && (
              <button
                type="button"
                onClick={() => { setSearchInput(''); setActiveBucket('all'); setFacets({}) }}
                style={resetLinkStyle}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <ul style={listStyle}>
          {visibleItems.length === 0 && !isLoading && (
            <li style={{ padding: 16, color: 'var(--ink-mute)', fontSize: 13 }}>
              No matches. Try a different search.
            </li>
          )}
          {visibleItems.map((item) => {
            const isSelected = selected?.id === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  style={listItemStyle(isSelected)}
                >
                  <span style={{ ...dotStyle, background: BUCKET_COLORS[item.bucket], marginTop: 6 }} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{
                      display: 'block', fontWeight: 500,
                      color: 'var(--ink)', fontSize: 14,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>{item.name}</span>
                    <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-soft)' }}>
                      {item.city || 'Unknown location'}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
          {weaverCursor && (
            <li style={{ padding: '10px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <button
                  type="button"
                  onClick={goToPrevPage}
                  disabled={currentPage <= 1 || weaverLoading}
                  style={{
                    ...pageNavBtnStyle,
                    ...(currentPage <= 1 || weaverLoading ? disabledBtnStyle : {}),
                  }}
                >
                  ← Prev
                </button>
                <span style={{ fontSize: 12, color: 'var(--ink-soft)', whiteSpace: 'nowrap' }}>
                  {weaverLoading ? 'Loading…' : `Page ${currentPage}${totalPages ? ` of ${totalPages}` : ''}`}
                </span>
                <button
                  type="button"
                  onClick={goToNextPage}
                  disabled={!weaverCursor || weaverLoading}
                  style={{
                    ...pageNavBtnStyle,
                    ...(!weaverCursor || weaverLoading ? disabledBtnStyle : {}),
                  }}
                >
                  Next →
                </button>
              </div>
              {searchInput.trim() && (
                <p style={{ margin: '8px 2px 0', fontSize: 11, color: 'var(--ink-mute)', lineHeight: 1.4 }}>
                  Weaver text search filters the loaded page only — use
                  pagination or narrow by state to see more.
                </p>
              )}
            </li>
          )}
        </ul>
      </div>

      {/* Right side panel for selected item */}
      {selected && (
        <div style={rightPanelStyle}>
          <button
            type="button"
            onClick={onCloseSelected}
            aria-label="Close"
            style={closeBtnStyle}
          >
            ✕
          </button>
          <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--rule)' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em',
              color: 'var(--ink-soft)',
            }}>
              <span style={{ ...dotStyle, background: BUCKET_COLORS[selected.bucket] }} />
              {BUCKET_LABELS[selected.bucket]}
            </span>
            <h3 style={{
              fontSize: 22, fontWeight: 500,
              color: 'var(--ink-dark)', margin: '8px 0 4px',
            }}>
              {selected.name}
            </h3>
            {selected.city && (
              <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: 14 }}>
                {selected.city}
              </p>
            )}
          </div>

          <div style={{ padding: 20, overflowY: 'auto', flex: 1 }}>
            {selected.meta.map(([k, v]) => (
              <div key={k} style={metaRowStyle}>
                <span style={metaKeyStyle}>{k.replace(/_/g, ' ')}</span>
                <span style={metaValStyle}>{String(v)}</span>
              </div>
            ))}

            {selected.kind === 'person' && (
              <>
                {!contactOpen && contact.phase !== 'done' && (
                  <button
                    type="button"
                    onClick={() => setContactOpen(true)}
                    style={primaryBtnStyle}
                  >
                    Contact them
                  </button>
                )}

                {contactOpen && contact.phase !== 'done' && (
                  <form onSubmit={onSubmitContact} style={{ marginTop: 18 }}>
                    <p style={{
                      fontSize: 13, color: 'var(--ink-soft)',
                      margin: '0 0 12px', lineHeight: 1.5,
                    }}>
                      Share your details. We&apos;ll let {selected.name.split(' ')[0] || 'them'} know
                      you reached out — their direct line will show after you submit.
                    </p>
                    <input
                      required type="text" placeholder="Your name"
                      value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                      style={fieldStyle}
                    />
                    <input
                      required type="email" placeholder="Your email"
                      value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                      style={fieldStyle}
                    />
                    <input
                      type="tel" placeholder="Phone (optional)"
                      value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      style={fieldStyle}
                    />
                    <textarea
                      placeholder="Message (optional)"
                      value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                      rows={3}
                      style={{ ...fieldStyle, resize: 'vertical', minHeight: 70 }}
                    />
                    {contact.phase === 'error' && (
                      <div style={{ color: 'var(--accent-deep)', fontSize: 13, marginBottom: 10 }}>
                        {contact.message}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="submit"
                        disabled={contact.phase === 'submitting'}
                        style={{ ...primaryBtnStyle, marginTop: 0, flex: 1 }}
                      >
                        {contact.phase === 'submitting' ? 'Sending…' : 'Send'}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setContactOpen(false); setContact({ phase: 'idle' }) }}
                        style={ghostBtnStyle}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {contact.phase === 'done' && (
                  <div style={{
                    marginTop: 18, padding: 16,
                    background: 'var(--accent-pale)',
                    border: '1px solid var(--accent-soft)',
                    borderRadius: 'var(--r-md)',
                  }}>
                    <h4 style={{
                      margin: '0 0 8px', fontSize: 14, fontWeight: 600,
                      color: 'var(--ink-dark)',
                    }}>
                      Thanks — your note is on its way.
                    </h4>
                    {contact.contact.email || contact.contact.phone ? (
                      <>
                        <p style={{ fontSize: 13, color: 'var(--ink-soft)', margin: '0 0 10px' }}>
                          You can also reach {contact.contact.name.split(' ')[0]} directly:
                        </p>
                        {contact.contact.email && (
                          <div style={{ fontSize: 13, marginBottom: 4 }}>
                            <span style={{ color: 'var(--ink-mute)' }}>Email · </span>
                            <a href={`mailto:${contact.contact.email}`} style={linkStyle}>
                              {contact.contact.email}
                            </a>
                          </div>
                        )}
                        {contact.contact.phone && (
                          <div style={{ fontSize: 13 }}>
                            <span style={{ color: 'var(--ink-mute)' }}>Phone · </span>
                            <a href={`tel:${contact.contact.phone.replace(/\s/g, '')}`} style={linkStyle}>
                              {contact.contact.phone}
                            </a>
                          </div>
                        )}
                      </>
                    ) : (
                      <p style={{ fontSize: 13, color: 'var(--ink-soft)', margin: 0 }}>
                        We&apos;ll forward your message and circle back via email.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}

            {selected.kind === 'weaver' && (
              <>
                {!weaverContactOpen && weaverContact.phase !== 'done' && (
                  <button
                    type="button"
                    onClick={() => setWeaverContactOpen(true)}
                    style={primaryBtnStyle}
                  >
                    Contact them
                  </button>
                )}

                {weaverContactOpen && weaverContact.phase !== 'done' && (
                  <form onSubmit={onSubmitWeaverContact} style={{ marginTop: 18 }}>
                    <p style={{
                      fontSize: 13, color: 'var(--ink-soft)',
                      margin: '0 0 12px', lineHeight: 1.5,
                    }}>
                      Share your details. We&apos;ll connect you with {selected.name.split(' ')[0] || 'this weaver'} —
                      a team member will reach out to them on your behalf.
                    </p>
                    <input
                      required type="text" placeholder="Your name"
                      value={weaverForm.name} onChange={(e) => setWeaverForm({ ...weaverForm, name: e.target.value })}
                      style={fieldStyle}
                    />
                    <input
                      required type="email" placeholder="Your email"
                      value={weaverForm.email} onChange={(e) => setWeaverForm({ ...weaverForm, email: e.target.value })}
                      style={fieldStyle}
                    />
                    <input
                      type="tel" placeholder="Phone (optional)"
                      value={weaverForm.phone} onChange={(e) => setWeaverForm({ ...weaverForm, phone: e.target.value })}
                      style={fieldStyle}
                    />
                    <textarea
                      placeholder="Message (optional)"
                      value={weaverForm.message} onChange={(e) => setWeaverForm({ ...weaverForm, message: e.target.value })}
                      rows={3}
                      style={{ ...fieldStyle, resize: 'vertical', minHeight: 70 }}
                    />
                    {weaverContact.phase === 'error' && (
                      <div style={{ color: 'var(--accent-deep)', fontSize: 13, marginBottom: 10 }}>
                        {weaverContact.message}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="submit"
                        disabled={weaverContact.phase === 'submitting'}
                        style={{ ...primaryBtnStyle, marginTop: 0, flex: 1 }}
                      >
                        {weaverContact.phase === 'submitting' ? 'Sending…' : 'Send'}
                      </button>
                      <button
                        type="button"
                        onClick={() => { setWeaverContactOpen(false); setWeaverContact({ phase: 'idle' }) }}
                        style={ghostBtnStyle}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {weaverContact.phase === 'done' && (
                  <div style={{
                    marginTop: 18, padding: 16,
                    background: 'var(--accent-pale)',
                    border: '1px solid var(--accent-soft)',
                    borderRadius: 'var(--r-md)',
                  }}>
                    <h4 style={{
                      margin: '0 0 8px', fontSize: 14, fontWeight: 600,
                      color: 'var(--ink-dark)',
                    }}>
                      Thanks — your request is in.
                    </h4>
                    <p style={{ fontSize: 13, color: 'var(--ink-soft)', margin: 0 }}>
                      Our team will reach out to {selected.name.split(' ')[0]} and connect
                      you both. We&apos;ll follow up via email with an update.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {weaverLoading && (
        <div style={mapSpinnerStyle} aria-live="polite" aria-busy="true">
          <svg width="20" height="20" viewBox="0 0 50 50" role="img" aria-label="Loading census">
            <circle cx="25" cy="25" r="20" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="6" />
            <circle
              cx="25" cy="25" r="20" fill="none" stroke="var(--accent-deep)"
              strokeWidth="6" strokeLinecap="round" strokeDasharray="80 130"
            >
              <animateTransform
                attributeName="transform" type="rotate"
                from="0 25 25" to="360 25 25" dur="0.85s" repeatCount="indefinite"
              />
            </circle>
          </svg>
          <span>Loading census…</span>
        </div>
      )}

      <Map
        ref={mapRef}
        initialViewState={{ latitude: 22, longitude: 78, zoom: 3 }}
        style={{ width: '100%', height: '100%' }}
        mapStyle="mapbox://styles/mapbox/light-v11"
        mapboxAccessToken={MAPBOX_TOKEN}
      >
        <NavigationControl style={navControlStyle} />
        {positioned.map((item) => {
          const isHovered = hoveredId === item.id
          const isSelected = selected?.id === item.id
          const size = isSelected ? 18 : isHovered ? 16 : 12
          return (
            <Marker
              key={item.id}
              latitude={item.latitude as number}
              longitude={item.longitude as number}
              anchor="center"
            >
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onSelect(item) }}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                aria-label={item.name}
                style={{
                  width: size, height: size, borderRadius: '50%',
                  background: BUCKET_COLORS[item.bucket],
                  border: '2px solid white',
                  boxShadow: isSelected || isHovered
                    ? '0 0 0 4px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.15)'
                    : '0 1px 3px rgba(0,0,0,0.2)',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'width 120ms ease, height 120ms ease, box-shadow 120ms ease',
                }}
              />
            </Marker>
          )
        })}
      </Map>
    </div>
  )
}

export default MapView

// ---------- styles ----------

const leftRailStyle: React.CSSProperties = {
  position: 'absolute',
  top: 16,
  left: 16,
  zIndex: 10,
  width: 320,
  maxHeight: 'calc(100% - 32px)',
  display: 'flex',
  flexDirection: 'column',
  background: 'color-mix(in srgb, var(--bg) 96%, transparent)',
  backdropFilter: 'blur(8px)',
  border: '1px solid var(--rule)',
  borderRadius: 'var(--r-md)',
  boxShadow: '0 6px 24px rgba(0,0,0,0.08)',
  overflow: 'hidden',
}

const rightPanelStyle: React.CSSProperties = {
  position: 'absolute',
  top: 16,
  right: 16,
  zIndex: 10,
  width: 340,
  maxHeight: 'calc(100% - 32px)',
  display: 'flex',
  flexDirection: 'column',
  background: 'color-mix(in srgb, var(--bg) 98%, transparent)',
  backdropFilter: 'blur(8px)',
  border: '1px solid var(--rule)',
  borderRadius: 'var(--r-md)',
  boxShadow: '0 6px 24px rgba(0,0,0,0.10)',
  overflow: 'hidden',
}

const searchInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 10px',
  fontSize: 14,
  border: '1px solid var(--rule)',
  borderRadius: 6,
  background: 'var(--surface)',
  color: 'var(--ink)',
  outline: 'none',
  boxSizing: 'border-box',
}

const chipStyle = (active: boolean, color: string): React.CSSProperties => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  padding: '4px 9px',
  fontSize: 12,
  fontWeight: active ? 600 : 400,
  background: active ? color : 'transparent',
  color: active ? 'white' : 'var(--ink-soft)',
  border: `1px solid ${active ? color : 'var(--rule)'}`,
  borderRadius: 999,
  cursor: 'pointer',
  transition: 'background 120ms ease, color 120ms ease',
})

const dotStyle: React.CSSProperties = {
  display: 'inline-block',
  width: 8,
  height: 8,
  borderRadius: '50%',
}

const listStyle: React.CSSProperties = {
  margin: 0,
  padding: 0,
  listStyle: 'none',
  overflowY: 'auto',
  flex: 1,
  minHeight: 0,
}

const listItemStyle = (selected: boolean): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  width: '100%',
  padding: '10px 14px',
  background: selected ? 'var(--accent-pale)' : 'transparent',
  border: 'none',
  borderBottom: '1px solid var(--rule-soft)',
  cursor: 'pointer',
  textAlign: 'left',
  transition: 'background 120ms ease',
})

const facetWrapStyle: React.CSSProperties = {
  marginTop: 10,
  paddingTop: 10,
  borderTop: '1px solid var(--rule-soft)',
}

const facetLabelStyle: React.CSSProperties = {
  fontSize: 11,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: 'var(--ink-mute)',
  marginBottom: 6,
}

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '7px 9px',
  fontSize: 13,
  border: '1px solid var(--rule)',
  borderRadius: 6,
  background: 'var(--surface)',
  color: 'var(--ink)',
  outline: 'none',
  boxSizing: 'border-box',
  cursor: 'pointer',
}

const facetMetaStyle: React.CSSProperties = {
  marginTop: 8,
  fontSize: 12,
  color: 'var(--ink-soft)',
  lineHeight: 1.4,
}

const mapSpinnerStyle: React.CSSProperties = {
  position: 'absolute',
  top: 14,
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 5,
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '7px 14px 7px 11px',
  borderRadius: 999,
  background: 'rgba(255,255,255,0.94)',
  border: '1px solid var(--rule)',
  boxShadow: '0 2px 10px rgba(0,0,0,0.10)',
  fontSize: 12,
  fontWeight: 500,
  color: 'var(--ink-soft)',
  pointerEvents: 'none', // never intercept map drag/zoom
  backdropFilter: 'blur(4px)',
}

const pageNavBtnStyle: React.CSSProperties = {
  padding: '6px 12px',
  fontSize: 13,
  fontWeight: 500,
  color: 'var(--accent-deep)',
  background: 'transparent',
  border: '1px solid var(--rule)',
  borderRadius: 6,
  cursor: 'pointer',
}

const disabledBtnStyle: React.CSSProperties = {
  opacity: 0.4,
  cursor: 'not-allowed',
}

const resetLinkStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--accent-deep)',
  fontSize: 12,
  textDecoration: 'underline',
  cursor: 'pointer',
  padding: 0,
}

const closeBtnStyle: React.CSSProperties = {
  position: 'absolute',
  top: 10,
  right: 10,
  width: 26,
  height: 26,
  borderRadius: '50%',
  border: '1px solid var(--rule)',
  background: 'var(--surface)',
  color: 'var(--ink-soft)',
  cursor: 'pointer',
  fontSize: 14,
  lineHeight: 1,
  zIndex: 1,
}

const metaRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: 10,
  padding: '6px 0',
  borderBottom: '1px solid var(--rule-soft)',
  fontSize: 13,
}

const metaKeyStyle: React.CSSProperties = {
  flexShrink: 0,
  width: 90,
  color: 'var(--ink-mute)',
  textTransform: 'capitalize',
}

const metaValStyle: React.CSSProperties = {
  flex: 1,
  color: 'var(--ink)',
  wordBreak: 'break-word',
}

const primaryBtnStyle: React.CSSProperties = {
  display: 'inline-block',
  width: '100%',
  marginTop: 16,
  padding: '9px 14px',
  fontSize: 14,
  fontWeight: 500,
  color: 'var(--bg)',
  background: 'var(--accent-deep)',
  border: '1px solid var(--accent-deep)',
  borderRadius: 6,
  cursor: 'pointer',
}

const ghostBtnStyle: React.CSSProperties = {
  padding: '9px 14px',
  fontSize: 14,
  color: 'var(--ink-soft)',
  background: 'transparent',
  border: '1px solid var(--rule)',
  borderRadius: 6,
  cursor: 'pointer',
}

const fieldStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  padding: '8px 10px',
  marginBottom: 8,
  fontSize: 14,
  border: '1px solid var(--rule)',
  borderRadius: 6,
  background: 'var(--surface)',
  color: 'var(--ink)',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
}

const linkStyle: React.CSSProperties = {
  color: 'var(--accent-deep)',
  textDecoration: 'none',
  borderBottom: '1px solid var(--accent-soft)',
}

const navControlStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 20,
  right: 20,
  padding: 5,
  background: 'var(--surface)',
  borderRadius: 8,
  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
}
