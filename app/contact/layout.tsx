import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact Good Times Bar & Grill in Maitland, FL for reservations, private events, and inquiries.',
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children
}
