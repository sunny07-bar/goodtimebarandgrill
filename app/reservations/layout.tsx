import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Reservations',
  description: 'Reserve your table at Good Times Bar & Grill in Maitland, FL.',
}

export default function ReservationsLayout({ children }: { children: React.ReactNode }) {
  return children
}
