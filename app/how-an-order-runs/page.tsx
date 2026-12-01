import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/navbar'
import { HomeOrderSteps } from '@/components/home-order-steps'

export const metadata: Metadata = {
  title: 'How an order runs on Luna',
  description:
    'From a brief to a piece ready to sell: send a brief, choose the makers by role, get an instant quote, approve a sample and follow it live.',
}

// #2722 — the five-step order walk-through, moved off the home page to its
// own page and linked from "One system. Every surface."
export default function HowAnOrderRunsPage() {
  return (
    <main>
      <Navbar />
      <HomeOrderSteps />
      <div style={{ maxWidth: 'min(78rem, calc(100vw - 3rem))', margin: '0 auto', padding: '0 clamp(1.25rem, 4vw, 4rem) 5rem' }}>
        <Link
          href="/#how"
          style={{ fontSize: 15, fontWeight: 500, color: 'var(--ink)', textDecoration: 'underline', textUnderlineOffset: 4 }}
        >
          Back to the product
        </Link>
      </div>
    </main>
  )
}
