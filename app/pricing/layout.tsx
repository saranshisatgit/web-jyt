import type { Metadata } from 'next'

// page.tsx is "use client" (we read x-currency via context to render
// localized pricing). Metadata can't live on a client component, so the
// SEO title/description sits here in a passthrough layout instead.
export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Pay when you sell: no monthly fee when JYT takes the payment (2% + 15% commission), or ₹1,000 a month with your own payment account. Makers join free.',
}

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children
}
