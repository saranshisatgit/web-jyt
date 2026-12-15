import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/navbar'

/**
 * /privacy-policy/mobile: privacy policy for the JYT Partner app
 * (Android: com.jyt.partner on Google Play; iPhone and iPad: com.jyt.partner).
 *
 * Written from what the apps actually do (checked against apps/partner-android
 * and apps/partner-ios in the jyt repo, December 2026):
 * - no analytics, advertising or crash-reporting SDKs. Android's only
 *   third-party SDK is Firebase Cloud Messaging, for push.
 * - Android permissions: INTERNET, POST_NOTIFICATIONS. iOS asks for camera,
 *   microphone and photo library, each only when the partner uses it.
 * - the sign-in token is kept in the iOS Keychain / Android encrypted storage.
 *
 * If an app gains an SDK, a permission or a new kind of data, update this page
 * AND the store forms (Play Data safety, App Store privacy) in the same change.
 *
 * #delete-account is the URL to give Google Play's "Delete account URL".
 */

export const metadata: Metadata = {
  title: 'Privacy policy for the JYT Partner app',
  description:
    'What the JYT Partner app for Android, iPhone and iPad collects, why, who it is shared with, and how to delete your account.',
}

const UPDATED = '15 December 2026'
const EMAIL = 'privacy@jaalyantra.com'

type Row = { what: string; why: string; shared: string }

const DATA: Row[] = [
  {
    what: 'Name, email address, phone number',
    why: 'To create your partner account, sign you in and contact you about your work.',
    shared: 'Email and messaging providers that deliver our messages to you.',
  },
  {
    what: 'Password or PIN',
    why: 'To sign you in. We store only a secure hash, never the password itself.',
    shared: 'No one.',
  },
  {
    what: 'Business details: business and store name, shop address, country and currency',
    why: 'To set up your store, show your products to buyers and arrange shipping.',
    shared: 'Buyers see your store name. Couriers see the pickup address when you ship.',
  },
  {
    what: 'Photos and videos you add',
    why: 'To show your products to buyers and record work on orders, designs and tasks.',
    shared: 'Product photos are public in your store. Other media is seen only by the people working on that order with you.',
  },
  {
    what: 'Products, prices, orders, designs, tasks, stock and payments',
    why: 'This is the work you do through the app: selling, producing and getting paid.',
    shared: 'Buyers see your product listings. Payment providers process payments.',
  },
  {
    what: 'Push notification token',
    why: 'To send you alerts about new orders and work on this device.',
    shared: 'Google Firebase Cloud Messaging (Android) and Apple Push Notification service (iPhone and iPad) deliver the alerts.',
  },
]

export default function MobilePrivacyPolicy() {
  return (
    <main>
      <Navbar />
      <section className="kt-hero compact">
        <div className="container">
          <span className="kt-eyebrow">
            <span className="dot" aria-hidden />
            Legal
          </span>
          <h1 className="kt-display l" style={{ marginTop: '20px', marginBottom: '16px' }}>
            Privacy policy for the partner app.
          </h1>
          <p className="muted" style={{ fontSize: '18px', maxWidth: '640px', lineHeight: 1.4, margin: 0 }}>
            For the JYT Partner app on Android, iPhone and iPad. Last updated {UPDATED}.
          </p>
        </div>
      </section>

      <section className="kt-section">
        <div className="container">
          <article className="prose prose-navy" style={{ maxWidth: '760px', margin: '0 auto' }}>
            <h2>Who we are</h2>
            <p>
              The JYT Partner app is made by Jaal Yantra Textiles, Kotwali Bazaar Road, Dharamshala, Himachal Pradesh
              176215, India (&ldquo;we&rdquo;, &ldquo;us&rdquo;). It is for the weavers, makers, boutiques and
              individual partners who work with us. This page covers the app only. Our{' '}
              <Link href="/privacy-policy">main privacy policy</Link> covers our website and other services.
            </p>

            <h2>The short version</h2>
            <ul>
              <li>We collect only what the app needs to run your work with us.</li>
              <li>We do not sell your data, and we do not use it for advertising.</li>
              <li>
                The app has no analytics, advertising or tracking tools, and does not track you across other apps or
                websites.
              </li>
              <li>The app does not collect your location, contacts or browsing history.</li>
              <li>
                You can ask us to delete your account at any time. See{' '}
                <a href="#delete-account">Delete your account</a>.
              </li>
            </ul>

            <h2>What the app collects, and why</h2>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>What</th>
                    <th>Why</th>
                    <th>Who else sees it</th>
                  </tr>
                </thead>
                <tbody>
                  {DATA.map((r) => (
                    <tr key={r.what}>
                      <td>{r.what}</td>
                      <td>{r.why}</td>
                      <td>{r.shared}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              All of this is linked to your partner account. We use it to provide the app and our services to you,
              and for nothing else.
            </p>

            <h2>What stays on your phone</h2>
            <p>
              The app keeps a sign-in token on your phone so you stay signed in: in the Keychain on iPhone and iPad,
              and in encrypted storage on Android. Signing out removes it. Photos you pick are read only when you add
              them, and only the ones you choose are uploaded.
            </p>

            <h2>Permissions the app asks for</h2>
            <ul>
              <li>
                <strong>Camera and microphone</strong> (iPhone and iPad): to take photos or record a video for a
                product, order or task. Asked the first time you use the camera. On Android, photos are taken with your
                phone&rsquo;s own camera app, so the app does not ask for camera permission.
              </li>
              <li>
                <strong>Photos</strong> (iPhone and iPad): to attach photos and videos you choose from your library.
                On Android, the system photo picker is used, so the app sees only the photos you pick.
              </li>
              <li>
                <strong>Notifications</strong> (Android and iPhone/iPad): to alert you about new orders and work. You
                can turn them off in your phone&rsquo;s settings at any time.
              </li>
            </ul>
            <p>You can say no to any of these. The rest of the app keeps working.</p>

            <h2>Who we share data with</h2>
            <p>We share data only with the people and services that help us run your work, for that purpose:</p>
            <ul>
              <li>Buyers, who see your store name, products, photos and prices.</li>
              <li>Other partners working on the same order with you, who see what that order needs.</li>
              <li>Couriers, who receive pickup and delivery details when goods ship.</li>
              <li>Payment providers, who process payments to and from you.</li>
              <li>
                Hosting, file storage, email and messaging providers, and Google and Apple for push notifications.
              </li>
              <li>Authorities, when the law requires it.</li>
            </ul>
            <p>We do not sell or rent your personal data to anyone.</p>

            <h2>How we protect it</h2>
            <p>
              Everything the app sends travels over an encrypted (HTTPS) connection. Passwords and PINs are stored only
              as secure hashes. Access to partner data inside our team is limited to people who need it to support
              you.
            </p>

            <h2>How long we keep it</h2>
            <p>
              We keep your account data while your account is open. Records of orders, invoices and payments are kept
              for as long as Indian tax and accounting law requires, even after an account is closed. Everything else
              is deleted when you delete your account.
            </p>

            <h2 id="delete-account">Delete your account</h2>
            <p>To delete your partner account and its data:</p>
            <ol>
              <li>
                Email <a href={`mailto:${EMAIL}?subject=Delete%20my%20partner%20account`}>{EMAIL}</a> from the email
                address on your account, with the subject &ldquo;Delete my partner account&rdquo;. If you sign in with
                a phone number, tell us that number.
              </li>
              <li>We confirm it is you, and tell you about any open orders or payments that need finishing first.</li>
              <li>
                We delete your account, profile, store, product listings, photos and device tokens within 30 days, and
                email you when it is done.
              </li>
            </ol>
            <p>
              Order, invoice and payment records that Indian law requires us to keep are retained for that period and
              then deleted. You can also ask us to delete only some of your data, such as particular photos, without
              closing your account.
            </p>

            <h2>Your rights</h2>
            <p>
              You can ask to see the personal data we hold about you, correct it, or delete it. Most details can be
              changed in the app or on the partner portal. For anything else, email{' '}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. We reply within 30 days.
            </p>

            <h2>Children</h2>
            <p>The app is for businesses and working adults. It is not meant for anyone under 18.</p>

            <h2>Changes to this policy</h2>
            <p>
              If the app starts collecting something new, we update this page and the &ldquo;Last updated&rdquo; date
              before that release, and tell partners in the app or by email when a change matters to them.
            </p>

            <h2>Contact</h2>
            <p>
              Questions or complaints about privacy: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <br />
              Jaal Yantra Textiles, Kotwali Bazaar Road, Dharamshala, Himachal Pradesh 176215, India
            </p>
            <p>
              You can also raise a concern through our <Link href="/stakeholders/grievance">grievance procedure</Link>.
            </p>
          </article>
        </div>
      </section>
    </main>
  )
}
