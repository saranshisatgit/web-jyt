'use client'
/* eslint-disable @next/next/no-img-element -- media from our backend, already sized */
import type { CSSProperties } from 'react'
import { motion } from 'framer-motion'
import { Btn, Card, CardBody, CardHead, Check, ScenePlayer, StaggerItem, Tag, serif } from '@/components/mockup-kit'

type Img = { url: string; alt: string }

const muted: CSSProperties = { color: 'var(--ink-soft)', fontSize: 13 }

/** Garment photos drifting on a canvas, as on a moodboard. */
function Canvas({ images }: { images: Img[] }) {
  const spots = [
    { left: '4%', top: '8%', w: 150, r: -6 },
    { left: '36%', top: '2%', w: 170, r: 3 },
    { left: '70%', top: '12%', w: 140, r: 7 },
    { left: '16%', top: '52%', w: 140, r: 4 },
    { left: '52%', top: '48%', w: 160, r: -5 },
  ]
  return (
    <Card>
      <CardHead eyebrow="Your design" title="Kantha border shawl" right={<Tag kind="navy">Canvas</Tag>} />
      <div style={{ position: 'relative', height: 300, overflow: 'hidden' }}>
        {spots.map((p, i) => {
          const m = images[i % Math.max(1, images.length)]
          if (!m) return null
          return (
            <motion.img
              key={i}
              src={m.url}
              alt=""
              initial={{ opacity: 0, scale: 0.8, rotate: 0, x: (i % 2 ? 60 : -60), y: 40 }}
              animate={{ opacity: 1, scale: 1, rotate: p.r, x: [0, i % 2 ? 18 : -14, 0], y: [0, -12, 0] }}
              transition={{
                opacity: { delay: i * 0.15, duration: 0.5 },
                scale: { delay: i * 0.15, duration: 0.5 },
                rotate: { delay: i * 0.15, duration: 0.6 },
                x: { delay: 0.6 + i * 0.1, duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
                y: { delay: 0.6 + i * 0.1, duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
              }}
              style={{
                position: 'absolute',
                left: p.left,
                top: p.top,
                width: p.w,
                aspectRatio: '4 / 5',
                objectFit: 'cover',
                borderRadius: 8,
                boxShadow: '0 10px 30px rgba(0,0,0,.18)',
                background: 'var(--cream)',
              }}
            />
          )
        })}
      </div>
    </Card>
  )
}

const MAKERS = [
  { name: 'Kantha Collective', rate: '₹1,000 / piece · setup ₹500', days: '20 days', initial: 'K' },
  { name: 'Lucknow Chikan Works', rate: '₹800 / piece', days: '30 days', initial: 'L' },
  { name: 'Bagru Block Studio', rate: '₹950 / piece', days: '25 days', initial: 'B' },
]

function Makers() {
  return (
    <Card>
      <CardHead eyebrow="Ask makers" title="Who takes this work" right={<Tag kind="green">12 pieces</Tag>} />
      <CardBody>
        {MAKERS.map((m, i) => (
          <StaggerItem key={m.name} i={i}>
            <span
              style={{
                width: 34, height: 34, borderRadius: 999, display: 'grid', placeItems: 'center',
                background: 'var(--cream)', ...serif, fontSize: 16,
              }}
            >
              {m.initial}
            </span>
            <span style={{ flex: 1 }}>
              <div style={{ fontSize: 14 }}>{m.name}</div>
              <div style={muted}>{m.rate} · {m.days}</div>
            </span>
            <Tag kind={i < 2 ? 'green' : 'white'}>{i < 2 ? 'Asked' : 'Ask'}</Tag>
          </StaggerItem>
        ))}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
          <Btn>Send to 2 makers</Btn>
        </motion.div>
      </CardBody>
    </Card>
  )
}

function Estimates() {
  const rows = [
    { name: 'Kantha Collective', total: '₹12,500', lowest: false },
    { name: 'Lucknow Chikan Works', total: '₹9,600', lowest: true },
  ]
  return (
    <Card>
      <CardHead eyebrow="Estimates" title="Firm for 14 days" right={<Tag kind="navy">From their rate cards</Tag>} />
      <CardBody>
        {rows.map((r, i) => (
          <StaggerItem key={r.name} i={i}>
            <span style={{ flex: 1, fontSize: 14 }}>{r.name}</span>
            <Tag kind="green">Firm</Tag>
            <span style={{ ...serif, fontSize: 20, minWidth: 90, textAlign: 'right' }}>{r.total}</span>
            {r.lowest ? <Tag kind="orange">Lowest</Tag> : <span style={{ width: 54 }} />}
          </StaggerItem>
        ))}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          style={{ marginTop: 10, padding: '12px 14px', borderRadius: 10, background: 'var(--cream)', fontSize: 13 }}
        >
          Accept Lucknow Chikan Works · deposit ₹4,800 now, balance later
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}>
          <Btn accent>
            <Check size={14} /> Deposit paid · payment of your choice
          </Btn>
        </motion.div>
      </CardBody>
    </Card>
  )
}

const STAGES = ['Received', 'Accepted', 'Started', 'Finished', 'Ready to sell']

function Production({ images }: { images: Img[] }) {
  const hero = images[0]
  return (
    <Card>
      <CardHead eyebrow="Production" title="Lucknow Chikan Works is making it" right={<Tag kind="green">12 pieces</Tag>} />
      <CardBody>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${STAGES.length}, 1fr)`, gap: 6, marginTop: 4 }}>
          {STAGES.map((st, i) => (
            <div key={st}>
              <div style={{ height: 6, borderRadius: 999, background: 'var(--rule-soft)', overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ delay: 0.2 + i * 0.35, duration: 0.35 }}
                  style={{ height: '100%', background: 'var(--accent)' }}
                />
              </div>
              <div style={{ ...muted, fontSize: 11, marginTop: 6 }}>{st}</div>
            </div>
          ))}
        </div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.1, duration: 0.5 }}
          style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 18 }}
        >
          {hero && (
            <img
              src={hero.url}
              alt=""
              style={{ width: 84, aspectRatio: '4 / 5', objectFit: 'cover', borderRadius: 8, background: 'var(--cream)' }}
            />
          )}
          <div style={{ flex: 1 }}>
            <div style={{ ...serif, fontSize: 20 }}>Kantha border shawl</div>
            <div style={muted}>Made by Lucknow Chikan Works · the story travels with it</div>
          </div>
          <Tag kind="green">Ready to sell</Tag>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }}>
          <Btn>List it on your store</Btn>
        </motion.div>
      </CardBody>
    </Card>
  )
}

/** Design → makers → estimates → production, ready to sell. */
export function MakersReel({ images }: { images: Img[] }) {
  return (
    <ScenePlayer
      holdMs={[4200, 3600, 4200, 4600]}
      scenes={[
        { label: 'Your design', render: () => <Canvas images={images} /> },
        { label: 'Makers appear', render: () => <Makers /> },
        { label: 'Estimate and deposit', render: () => <Estimates /> },
        { label: 'Made, ready to sell', render: () => <Production images={images} /> },
      ]}
    />
  )
}
