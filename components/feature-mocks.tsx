'use client'

import '@/styles/feature-mocks.css'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/**
 * Small live-looking UI mockups that float over the features band's photos,
 * so each card shows its feature happening: a production tracker, order
 * toasts, a chat, a hosting switch, plugins toggling on, money moving.
 * Pure CSS loops (styles/feature-mocks.css) that start once on screen and
 * hold their final frame under reduced motion. Illustrative copy only.
 */
export type MockKind = 'production' | 'orders' | 'chat' | 'own' | 'plugins' | 'payments'

export const MOCK_KINDS: MockKind[] = ['production', 'orders', 'chat', 'own', 'plugins', 'payments']

function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [seen])
  return [ref, seen] as const
}

const at = (i: number) => ({ '--i': i }) as CSSProperties

const Tick = () => (
  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden>
    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

function Production() {
  const stages = ['Weaving', 'Dyeing', 'Stitching', 'Embroidery']
  return (
    <div className="fm-panel fm-production">
      <div className="fm-head">
        <span>Run · Indigo stole ×40</span>
        <span className="fm-live">live</span>
      </div>
      <ol>
        {stages.map((s, i) => (
          <li key={s} style={at(i)}>
            <span className="fm-dot">
              <Tick />
            </span>
            <span className="fm-stage">{s}</span>
            <span className="fm-bar">
              <span />
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Orders() {
  const orders = [
    ['New order', 'Handloom stole · Melbourne', '₹4,800'],
    ['New order', 'Kantha jacket · Florence', '₹12,600'],
    ['Shipped', 'Label printed · DTDC', ''],
  ]
  return (
    <div className="fm-stack fm-orders">
      {orders.map(([t, d, v], i) => (
        <div className="fm-toast" key={d} style={at(i)}>
          <span className="fm-toast-icon">{t === 'Shipped' ? '📦' : '🛍️'}</span>
          <span className="fm-toast-text">
            <b>{t}</b>
            <span>{d}</span>
          </span>
          {v ? <span className="fm-toast-value">{v}</span> : null}
        </div>
      ))}
    </div>
  )
}

function Chat() {
  return (
    <div className="fm-panel fm-chat">
      <div className="fm-bubble fm-in" style={at(0)}>
        Dyeing done for the stoles. Photos 👇
      </div>
      <div className="fm-bubble fm-in fm-photo" style={at(1)}>
        <span />
        <span />
        <span />
      </div>
      <div className="fm-typing" style={at(2)}>
        <i />
        <i />
        <i />
      </div>
      <div className="fm-bubble fm-out" style={at(3)}>
        Stage 2 marked done ✓ ₹1,200 is owed, paid Friday.
      </div>
    </div>
  )
}

function Own() {
  return (
    <div className="fm-panel fm-own">
      <div className="fm-label">Hosting</div>
      <div className="fm-seg">
        <span className="fm-seg-knob" />
        <span>Our cloud</span>
        <span>Your premises</span>
      </div>
      <div className="fm-own-row" style={at(0)}>
        <Tick /> Your data · export ready
      </div>
      <div className="fm-own-row" style={at(1)}>
        <Tick /> Your customers · yours
      </div>
    </div>
  )
}

function Plugins() {
  const plugins = ['Instagram sync', 'Courier labels', 'GST invoices']
  return (
    <div className="fm-panel fm-plugins">
      {plugins.map((p, i) => (
        <div className="fm-plugin" key={p} style={at(i)}>
          <span>{p}</span>
          <span className="fm-switch">
            <span />
          </span>
        </div>
      ))}
      <div className="fm-price" style={at(3)}>
        <b>₹0</b> / month each
      </div>
    </div>
  )
}

function Payments() {
  return (
    <div className="fm-stack fm-payments">
      <div className="fm-toast" style={at(0)}>
        <span className="fm-toast-icon">₹</span>
        <span className="fm-toast-text">
          <b>UPI · received</b>
          <span>Order #1042</span>
        </span>
        <span className="fm-toast-value fm-plus">+₹2,400</span>
      </div>
      <div className="fm-toast" style={at(1)}>
        <span className="fm-toast-icon">↗</span>
        <span className="fm-toast-text">
          <b>Payout · weaver</b>
          <span>Sent to bank</span>
        </span>
        <span className="fm-toast-value">₹1,800</span>
      </div>
    </div>
  )
}

const MOCKS: Record<MockKind, () => ReactNode> = {
  production: Production,
  orders: Orders,
  chat: Chat,
  own: Own,
  plugins: Plugins,
  payments: Payments,
}

export function FeatureMock({ kind, className = '' }: { kind: MockKind; className?: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const Mock = MOCKS[kind]
  if (!Mock) return null
  return (
    <div ref={ref} className={`fm fm--${kind}${seen ? ' is-seen' : ''} ${className}`} aria-hidden>
      <Mock />
    </div>
  )
}
