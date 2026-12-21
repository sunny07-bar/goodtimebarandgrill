import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { Accessibility, CheckCircle, MapPin, Phone, Mail } from 'lucide-react'
import { getAllSiteSettings } from '@/lib/queries'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Accessibility Statement',
  description:
    'Learn about our ongoing commitment to digital and physical accessibility at Good Times Bar & Grill under WCAG 2.1 Level AA and ADA standards.',
  robots: {
    index: false,
    follow: false,
  },
}

function isLocalRequest(): boolean {
  if (process.env.NODE_ENV === 'development') {
    return true
  }
  if (process.env.VERCEL) {
    return false
  }
  const host = headers().get('host') || ''
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)
}

export default async function AccessibilityPage() {
  if (!isLocalRequest()) {
    notFound()
  }

  const siteSettings = await getAllSiteSettings()

  const address =
    siteSettings.restaurant_address ||
    siteSettings.address ||
    '1720 Fennell St, Maitland, FL 32751'
  const phone = siteSettings.restaurant_phone || siteSettings.phone || ''
  const email = siteSettings.restaurant_email || siteSettings.email || ''

  return (
    <div className="section-bg-primary section-spacing">
      <div className="container-global max-w-4xl">
        <div className="text-center mb-10 md:mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#F59E0B]/10 border border-[#F59E0B]/25 rounded-full mb-4">
            <Accessibility className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
            <span className="text-xs md:text-sm font-semibold text-[#F59E0B] uppercase tracking-wider">
              Accessibility Commitment
            </span>
          </div>
          <h1 className="section-title mb-4 text-gradient-amber">Accessibility Statement</h1>
          <div className="section-divider-enhanced mb-6"></div>
          <p className="body-text max-w-2xl mx-auto text-base md:text-lg text-gray-300">
            Good Times Bar &amp; Grill is committed to ensuring digital and physical accessibility for all guests, including people with visual, auditory, motor, and cognitive disabilities.
          </p>
        </div>

        <div className="space-y-6 md:space-y-8">
          <section className="card-premium">
            <h2 className="card-title text-xl md:text-2xl text-[#F59E0B] mb-4">
              Standards &amp; Conformance Status
            </h2>
            <p className="body-text text-gray-300 leading-relaxed mb-4">
              We are actively working to conform all customer-facing pages of{' '}
              <span className="text-white font-semibold">goodtimesbarandgrill.com</span> to the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA standards in alignment with Title III of the Americans with Disabilities Act (ADA).
            </p>
            <p className="body-text text-gray-300 leading-relaxed">
              Rather than relying solely on third-party overlay widgets, we apply accessibility improvements directly in our website markup, keyboard navigation architecture, form error handling, and color contrast styling.
            </p>
          </section>

          <section className="card-premium">
            <h2 className="card-title text-xl md:text-2xl text-[#F59E0B] mb-4">
              Measures Taken on This Website
            </h2>
            <ul className="space-y-3 body-text text-gray-300">
              <li className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-[#F59E0B] flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-white">Full Keyboard Navigation:</strong>{' '}
                  Interactive menus, forms, gallery items, lightbox dialogs, and checkout flows can be operated via keyboard with visible focus indicators and a &ldquo;Skip to main content&rdquo; link.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-[#F59E0B] flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-white">Screen Reader Support:</strong>{' '}
                  Proper heading hierarchy, landmark regions, descriptive labels for icon buttons, associated form inputs, and live announcement regions for reservation, order, and checkout updates.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-[#F59E0B] flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-white">Visual Contrast &amp; Readability:</strong>{' '}
                  High-contrast foreground and background combinations, clear link differentiation, and legible typography across dark and amber themes.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-[#F59E0B] flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-white">Motion &amp; Media Controls:</strong>{' '}
                  Pause/Play controls on rotating homepage banners and full support for OS-level reduced motion settings (<code className="text-amber-300">prefers-reduced-motion</code>).
                </span>
              </li>
            </ul>
          </section>

          <section className="card-premium">
            <h2 className="card-title text-xl md:text-2xl text-[#F59E0B] mb-4">
              Need Assistance or Want to Report an Issue?
            </h2>
            <p className="body-text text-gray-300 leading-relaxed mb-6">
              If you encounter any accessibility barrier while browsing our menu, making a table reservation, or purchasing event tickets, please reach out to us directly and our team will gladly assist you right away.
            </p>

            <div className="space-y-4 body-text">
              {address && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#F59E0B] flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-white">Venue Location</p>
                    <p className="text-gray-300">{address}</p>
                  </div>
                </div>
              )}

              {phone && (
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-[#F59E0B] flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-white">Phone Assistance</p>
                    <a
                      href={`tel:${phone.replace(/\D/g, '')}`}
                      className="text-[#F59E0B] hover:text-[#FCD34D] underline underline-offset-4 font-medium"
                    >
                      {phone}
                    </a>
                  </div>
                </div>
              )}

              {email && (
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-[#F59E0B] flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-white">Email Accessibility Support</p>
                    <a
                      href={`mailto:${email}`}
                      className="text-[#F59E0B] hover:text-[#FCD34D] underline underline-offset-4 font-medium break-all"
                    >
                      {email}
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-sm text-gray-300">
                Third-party payment portals or external ticketing links are governed by their respective providers&apos; accessibility standards.
              </p>
              <Link
                href="/contact"
                className="btn-amber-sm inline-flex items-center justify-center whitespace-nowrap"
              >
                Contact Us Online
              </Link>
            </div>
          </section>

          <p className="text-center text-sm text-gray-400">
            Last reviewed and updated: December 2026
          </p>
        </div>
      </div>
    </div>
  )
}
