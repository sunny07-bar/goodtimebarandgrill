import type { Metadata } from 'next'
import { getMenuCategories, getMenuItems } from '@/lib/queries'
import MenuClient from '@/components/MenuClient'
import { Suspense } from 'react'

// Revalidate every 60 seconds so menu changes from the admin panel appear promptly
export const revalidate = 60

export const metadata: Metadata = {
  title: 'Menu',
}

export default async function MenuPage() {
  const categories = await getMenuCategories()
  const allItems = await getMenuItems()

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050505]" />}>
      <MenuClient categories={categories} items={allItems} />
    </Suspense>
  )
}
