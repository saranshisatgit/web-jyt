import homeI18n from '@/data/home-i18n.json'
import type { LocaleCode } from '@/lib/i18n/config'

/**
 * Translations for the home page blocks.
 *
 * Each block may carry `i18n: { "it-IT": <overlay>, "lv-LV": <overlay> }`,
 * set in the CMS like the rest of the block. An overlay has the section's
 * own shape but holds only the text: strings replace the English ones,
 * objects are merged key by key, arrays item by item (a null item keeps
 * the English one). Links, images, layouts and numbers stay as they are,
 * because only keys the English section already has are read.
 *
 * A block with no `i18n` falls back to data/home-i18n.json, the copy the
 * push script sends; a locale with no overlay (the English ones) shows the
 * English text.
 */

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** PURE — `base` with `overlay`'s text laid over it. Never adds keys. */
export function localize<T>(base: T, overlay: unknown): T {
  if (overlay === null || overlay === undefined) return base
  if (typeof base === 'string') return (typeof overlay === 'string' && overlay.trim() ? overlay : base) as T
  if (Array.isArray(base)) {
    if (!Array.isArray(overlay)) return base
    return base.map((item, i) => localize(item, overlay[i])) as T
  }
  if (isObject(base)) {
    if (!isObject(overlay)) return base
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(base)) out[k] = k === 'i18n' ? v : localize(v, overlay[k])
    return out as T
  }
  return base
}

/** The overlay for one section: the block's own, else the local copy. */
export function sectionOverlay(locale: LocaleCode | string, key: string, blockI18n?: unknown): unknown {
  if (isObject(blockI18n) && blockI18n[locale] !== undefined) return blockI18n[locale]
  return (homeI18n as Record<string, Record<string, unknown>>)[locale]?.[key]
}

/** Drop the `i18n` key from a section before it reaches the page. */
export function withoutI18n<T>(value: T): T {
  if (!isObject(value) || !('i18n' in value)) return value
  const { i18n: _drop, ...rest } = value as Record<string, unknown>
  return rest as T
}
