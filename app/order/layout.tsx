import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Order Online',
  description: 'Order food and drinks online for pickup, delivery, or dine-in at Good Times Bar & Grill.',
}

export default function OrderLayout({ children }: { children: React.ReactNode }) {
  return children
}
