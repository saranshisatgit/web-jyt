import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@medusajs/ui'
import { Navbar } from '@/components/navbar'
import styles from './mobile.module.css'

/**
 * /partner/mobile: the JYT Partner app for Android and iPhone.
 *
 * Store links live here. The iPhone app is in TestFlight but not yet on the
 * public App Store (an iTunes lookup for com.jyt.partner returns nothing), so
 * APP_STORE_URL stays null and the button reads "Coming soon". Set it to the
 * apps.apple.com link the day the app is released.
 */
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.jyt.partner'
const APP_STORE_URL: string | null = null
const PORTAL_URL = 'https://partner.jaalyantra.com'

export const metadata: Metadata = {
  title: 'Partner app for Android and iPhone',
  description:
    'JYT Partner puts your shop, orders, designs and incoming stock on your phone. Add a product in a minute and it goes live in your store.',
  openGraph: {
    title: 'JYT Partner: your workshop, in your pocket',
    description: 'Add products, follow orders and designs, and confirm stock as it arrives. For Android and iPhone.',
    images: [{ url: '/partner-app/og.jpg', width: 1200, height: 630 }],
  },
}

type Feature = { slug: string; label: string; title: string; body: string }

const FEATURES: Feature[] = [
  {
    slug: 'home',
    label: 'Home',
    title: 'Your shop at a glance',
    body: 'Open the app and see your design orders, inventory orders and products, with your latest pieces right below.',
  },
  {
    slug: 'add-product',
    label: 'Add a product',
    title: 'A new product in a minute',
    body: 'Tap +, take photos or pick them, then give it a name, a price and a few words about the piece. If it comes in sizes or colours, list them once and every option is made for you. It goes live in your store straight away.',
  },
  {
    slug: 'products',
    label: 'Products',
    title: 'See what is live',
    body: 'Every product with the price your buyers see, and which ones are still waiting for review.',
  },
  {
    slug: 'orders',
    label: 'Orders',
    title: 'Every order, as it moves',
    body: 'Status, total and date for each order. Open one to see the pieces in it and what comes next.',
  },
  {
    slug: 'design-detail',
    label: 'Designs',
    title: 'Designs through production',
    body: 'Photos, details and the production run for each design, so you always know where a piece stands.',
  },
  {
    slug: 'incoming-deliveries',
    label: 'Incoming deliveries',
    title: 'Stock, counted when it arrives',
    body: 'Materials on their way to you show up here. Confirm what reached you and your stock updates.',
  },
]

const SOLO = [
  { slug: 'tasks', title: 'Tasks', body: 'The work assigned to you, with what is due and when.' },
  { slug: 'folders', title: 'Shared folders', body: 'Briefs, photos and files for each job, in one place.' },
  { slug: 'payments', title: 'Payments', body: 'What you have been paid, and what is on its way.' },
]

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path fill="#34A853" d="M3.6 2.2 13.4 12l-9.8 9.8c-.4-.2-.6-.6-.6-1.1V3.3c0-.5.2-.9.6-1.1Z" />
      <path fill="#FBBC04" d="m16.9 15.5-3.5-3.5 3.5-3.5 4 2.3c1.1.6 1.1 1.8 0 2.4l-4 2.3Z" />
      <path fill="#4285F4" d="M16.9 8.5 13.4 12 3.6 2.2c.3-.2.8-.2 1.3.1l12 6.2Z" />
      <path fill="#EA4335" d="M16.9 15.5 4.9 21.7c-.5.3-1 .3-1.3.1l9.8-9.8 3.5 3.5Z" />
    </svg>
  )
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.6 1.3-.1 1.7-.8 3.3-.8 1.5 0 1.9.8 3.3.8 1.4 0 2.2-1.3 3-2.5 1-1.4 1.4-2.8 1.4-2.8s-2.7-1-2.7-4.2ZM13.9 4.9c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1.1 3 1.1.1 2.3-.6 3-1.4Z" />
    </svg>
  )
}

function StoreButtons() {
  return (
    <div className={styles.stores}>
      <a className={styles.store} href={PLAY_URL} target="_blank" rel="noopener noreferrer">
        <PlayIcon />
        <span>
          <small>Get it on</small>
          <strong>Google Play</strong>
        </span>
      </a>
      {APP_STORE_URL ? (
        <a className={styles.store} href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
          <AppleIcon />
          <span>
            <small>Download on the</small>
            <strong>App Store</strong>
          </span>
        </a>
      ) : (
        <span className={`${styles.store} ${styles.storeSoon}`} aria-disabled="true">
          <AppleIcon />
          <span>
            <small>Coming soon to the</small>
            <strong>App Store</strong>
          </span>
        </span>
      )}
    </div>
  )
}

function Phone({ slug, alt, size, priority }: { slug: string; alt: string; size?: 'hero' | 'small'; priority?: boolean }) {
  const cls = size === 'hero' ? styles.phoneHero : size === 'small' ? styles.phoneSmall : ''
  return (
    <div className={`${styles.phone} ${cls}`}>
      <Image
        src={`/partner-app/${slug}.webp`}
        alt={alt}
        width={660}
        height={1434}
        sizes="(min-width: 900px) 340px, 80vw"
        priority={priority}
      />
    </div>
  )
}

export default function PartnerMobilePage() {
  return (
    <main>
      <Navbar />

      <section className="kt-hero">
        <div className="container">
          <div className={styles.heroGrid}>
            <div>
              <div className={styles.brand}>
                <Image src="/partner-app/icon.png" alt="" width={56} height={56} />
                <div>
                  <div className={styles.brandName}>JYT Partner</div>
                  <div className={styles.brandSub}>For Android and iPhone</div>
                </div>
              </div>
              <h1 className="kt-display l" style={{ marginTop: '28px' }}>
                Your workshop, <em>in your pocket</em>.
              </h1>
              <p className="muted" style={{ fontSize: '19px', lineHeight: 1.55, marginTop: '20px', maxWidth: '560px' }}>
                The partner app puts your shop, your orders and your designs on your phone. Add a product from beside the
                loom, see an order the moment it comes in, and confirm stock when it reaches you.
              </p>
              <StoreButtons />
              <div className={styles.facts}>
                <span>Android 8.0 and newer</span>
                <span>iPhone on iOS 16 and newer</span>
                <span>Same account as the web portal</span>
              </div>
            </div>
            <Phone slug="home" alt="JYT Partner home screen with orders and products" size="hero" priority />
          </div>
        </div>
      </section>

      <section className="kt-section" id="features">
        <div className="container">
          <div className="kt-section-head">
            <div className="kt-eyebrow">What it does</div>
            <h2 className="kt-display m">
              Everything you run, <em>one tap away</em>.
            </h2>
          </div>
          <div className={styles.tour}>
            {FEATURES.map((f, i) => (
              <article key={f.slug} className={styles.row} data-flip={i % 2 === 1 ? 'true' : undefined}>
                <div className={styles.copy}>
                  <div className="kt-meta" style={{ color: 'var(--accent-deep)' }}>
                    {String(i + 1).padStart(2, '0')} · {f.label}
                  </div>
                  <h3 className="kt-display s" style={{ marginTop: '12px' }}>{f.title}</h3>
                  <p className="muted" style={{ fontSize: '17px', lineHeight: 1.6, marginTop: '16px' }}>{f.body}</p>
                </div>
                <div className={styles.shot}>
                  <Phone slug={f.slug} alt={`${f.label} screen in the JYT Partner app`} />
                </div>
              </article>
            ))}
          </div>
          <p className="muted" style={{ fontSize: '14px', marginTop: '56px' }}>
            Screens shown on iPhone with sample data. The Android app has the same features.
          </p>
        </div>
      </section>

      <section className="kt-section flush">
        <div className="container">
          <div className={styles.dark}>
            <div className="kt-eyebrow on-dark">Working on your own</div>
            <h2 className="kt-display m" style={{ color: 'var(--on-dark)', marginTop: '12px' }}>
              For designers, tailors and <em style={{ color: 'var(--on-dark)' }}>makers</em>.
            </h2>
            <p style={{ color: 'oklch(0.85 0.01 250)', fontSize: '17px', lineHeight: 1.6, marginTop: '16px', maxWidth: '620px' }}>
              If you take on jobs rather than run a shop, the app opens to your work instead: the tasks given to you, the
              files for each job, and your payments.
            </p>
            <div className={styles.trio}>
              {SOLO.map((s) => (
                <figure key={s.slug}>
                  <Phone slug={s.slug} alt={`${s.title} screen in the JYT Partner app`} size="small" />
                  <figcaption>
                    <strong>{s.title}</strong>
                    {s.body}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="kt-section" id="download">
        <div className="container">
          <div className="kt-section-head">
            <div className="kt-eyebrow">Get the app</div>
            <h2 className="kt-display m">
              On the phone <em>you already have</em>.
            </h2>
          </div>
          <div className={styles.platforms}>
            <article className="kt-card">
              <div className="kt-meta" style={{ color: 'var(--accent-deep)' }}>Android</div>
              <h3 className="kt-card-title" style={{ marginTop: '12px' }}>Live on Google Play</h3>
              <ul>
                <li>Works on Android 8.0 and newer</li>
                <li>Updates arrive by themselves from the Play Store</li>
                <li>Take product photos straight from the camera</li>
              </ul>
              <Button asChild>
                <a href={PLAY_URL} target="_blank" rel="noopener noreferrer">Get it on Google Play</a>
              </Button>
            </article>
            <article className="kt-card">
              <div className="kt-meta" style={{ color: 'var(--accent-deep)' }}>iPhone</div>
              <h3 className="kt-card-title" style={{ marginTop: '12px' }}>
                {APP_STORE_URL ? 'Live on the App Store' : 'Coming soon to the App Store'}
              </h3>
              <ul>
                <li>Works on iOS 16 and newer</li>
                <li>The same features as the Android app</li>
                <li>Take product photos straight from the camera</li>
              </ul>
              {APP_STORE_URL ? (
                <Button asChild>
                  <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">Download on the App Store</a>
                </Button>
              ) : (
                <Button asChild variant="secondary">
                  <Link href="/contact">Ask to try it early</Link>
                </Button>
              )}
            </article>
          </div>
          <p className="muted" style={{ fontSize: '16px', lineHeight: 1.6, marginTop: '32px', maxWidth: '640px' }}>
            Sign in with the same email you use on the{' '}
            <a className="kt-link" href={PORTAL_URL}>partner portal</a>. Prices, stock per option and longer edits stay on
            the portal; the app is for the things you do every day. Read the{' '}
            <Link className="kt-link" href="/privacy-policy/mobile">app&rsquo;s privacy policy</Link>.
          </p>
        </div>
      </section>

      <section className="kt-section flush">
        <div className="container" style={{ paddingTop: '40px', paddingBottom: '80px' }}>
          <div className="kt-apply-callout">
            <div>
              <div className="kt-eyebrow on-dark">Not a partner yet</div>
              <h3 className="kt-display s" style={{ color: 'var(--on-dark)', marginTop: '16px' }}>
                Bring your craft to <em style={{ color: 'var(--on-dark)' }}>more buyers</em>.
              </h3>
              <p style={{ color: 'oklch(0.85 0.01 250)', marginTop: '12px', maxWidth: '520px', fontSize: '17px', lineHeight: 1.6 }}>
                Tell us about your work. We will get back within a week with an onboarding window, and the app is ready
                the day your account is.
              </p>
            </div>
            <div className="kt-apply-callout-cta" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Button asChild><Link href="/contact">Get in touch →</Link></Button>
              <Button asChild variant="secondary"><Link href="/partner">How partnering works</Link></Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
