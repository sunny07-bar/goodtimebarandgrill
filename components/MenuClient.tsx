'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { Leaf, UtensilsCrossed, Wine, ChefHat, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import SupabaseImage from '@/components/SupabaseImage'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

type MenuType = 'food' | 'drink' | 'happy-hour'

const normalizeMenuType = (param: string | null): MenuType | null => {
  if (!param) return null
  const value = param.toLowerCase().trim()
  if (value === 'food') return 'food'
  if (value === 'drink' || value === 'drinks') return 'drink'
  if (
    value === 'happy-hour' ||
    value === 'happy_hour' ||
    value === 'happy-hours' ||
    value === 'happyhours'
  ) {
    return 'happy-hour'
  }
  return null
}

const getEffectiveCategoryType = (cat: any): MenuType => {
  const explicit = normalizeMenuType(cat?.category_type || null)
  if (explicit === 'happy-hour') return 'happy-hour'

  const slug = (cat?.slug || '').toLowerCase()
  const name = (cat?.name || '').toLowerCase()
  if (slug === 'happy-hour' || slug === 'happy-hours' || name.includes('happy hour')) {
    return 'happy-hour'
  }

  return explicit === 'drink' ? 'drink' : 'food'
}

interface MenuClientProps {
  categories: any[]
  items: any[]
}

export default function MenuClient({ categories, items }: MenuClientProps) {
  const searchParams = useSearchParams()
  // Toggle between 'food', 'drink', and 'happy-hour'
  const [selectedType, setSelectedType] = useState<MenuType>(() => {
    return normalizeMenuType(searchParams.get('type')) || 'food'
  })

  // Handle tab change (no animation)
  const handleTabChange = (type: MenuType) => {
    if (selectedType === type) return
    setSelectedType(type)
  }

  // Effect to sync with URL query param
  useEffect(() => {
    const parsedType = normalizeMenuType(searchParams.get('type'))
    if (parsedType) {
      setSelectedType(parsedType)
    }
  }, [searchParams])

  // Filter categories by effective type (keeps Happy Hour under its own tab without DB conflicts)
  const filteredCategories = useMemo(() => {
    return categories.filter(cat => getEffectiveCategoryType(cat) === selectedType)
  }, [categories, selectedType])

  // Default to first category of selected type if available
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)

  // Update selected category when type changes
  useEffect(() => {
    if (filteredCategories.length > 0) {
      // Try to keep the same category if it exists in the new filtered list
      const currentCategoryExists = filteredCategories.find(cat => cat.id === selectedCategoryId)
      if (!currentCategoryExists) {
        setSelectedCategoryId(filteredCategories[0].id)
      }
    } else {
      setSelectedCategoryId(null)
    }
  }, [selectedType, filteredCategories, selectedCategoryId])

  // Auto-scroll active category into view only if it's clipped out of bounds
  useEffect(() => {
    if (selectedCategoryId && categoryScrollRef.current) {
      const container = categoryScrollRef.current
      const activeButton = container.querySelector(`[data-category-id="${selectedCategoryId}"]`) as HTMLElement
      if (activeButton) {
        const btnLeft = activeButton.offsetLeft
        const btnRight = btnLeft + activeButton.offsetWidth
        const viewLeft = container.scrollLeft
        const viewRight = viewLeft + container.clientWidth
        if (btnLeft < viewLeft || btnRight > viewRight) {
          activeButton.scrollIntoView({
            behavior: 'smooth',
            inline: 'nearest',
            block: 'nearest'
          })
        }
      }
    }
  }, [selectedCategoryId])

  // Initialize with first category on mount
  useEffect(() => {
    if (filteredCategories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(filteredCategories[0].id)
    }
  }, [filteredCategories, selectedCategoryId])

  // Scroll tracking for category selector
  const categoryScrollRef = useRef<HTMLDivElement>(null)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [thumbWidthPct, setThumbWidthPct] = useState(35)
  const [canScroll, setCanScroll] = useState(false)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const scrollCategories = (direction: 'left' | 'right') => {
    const container = categoryScrollRef.current
    if (!container) return
    const offset = Math.max(220, container.clientWidth * 0.55)
    container.scrollBy({
      left: direction === 'left' ? -offset : offset,
      behavior: 'smooth',
    })
  }

  // Check if scrolling is possible and track scroll progress
  useEffect(() => {
    const container = categoryScrollRef.current
    if (!container) return

    const updateScrollInfo = () => {
      const { scrollLeft, scrollWidth, clientWidth } = container
      const maxScroll = Math.max(0, scrollWidth - clientWidth)
      const progress = maxScroll > 0 ? scrollLeft / maxScroll : 0
      const ratio = scrollWidth > 0 ? (clientWidth / scrollWidth) * 100 : 100

      setScrollProgress(progress)
      setThumbWidthPct(Math.max(24, Math.min(85, ratio)))
      setCanScroll(maxScroll > 2)
      setCanScrollLeft(scrollLeft > 2)
      setCanScrollRight(maxScroll - scrollLeft > 2)
    }

    // Initial check + post-layout check
    updateScrollInfo()
    const rafId = requestAnimationFrame(updateScrollInfo)

    // Update on scroll
    container.addEventListener('scroll', updateScrollInfo, { passive: true })

    // Update on resize
    window.addEventListener('resize', updateScrollInfo)

    return () => {
      cancelAnimationFrame(rafId)
      container.removeEventListener('scroll', updateScrollInfo)
      window.removeEventListener('resize', updateScrollInfo)
    }
  }, [filteredCategories])

  // Filter items based on selected category
  const filteredItems = selectedCategoryId
    ? items.filter(item => item.category_id === selectedCategoryId)
    : []

  // Get the selected category name for display
  const selectedCategory = selectedCategoryId
    ? categories.find(cat => cat.id === selectedCategoryId)
    : null

  return (
    <div className="section-spacing relative" style={{
      background: 'radial-gradient(60% 40% at 50% 0%, rgba(245,158,11,0.08), transparent 60%), linear-gradient(180deg, #0b0b0b, #050505)'
    }}>
      <div className="container-global relative z-10" style={{
        paddingLeft: 'max(16px, env(safe-area-inset-left, 16px))',
        paddingRight: 'max(16px, env(safe-area-inset-right, 16px))'
      }}>
        <div className="text-center mb-8 md:mb-10">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-gradient-amber" style={{
            fontFamily: "'Playfair Display', serif",
            letterSpacing: '1px',
            fontWeight: 700
          }}>OUR MENU</h1>
          <div className="section-divider-enhanced mb-5"></div>
          <p className="body-text max-w-3xl mx-auto text-base md:text-lg opacity-90">
            Discover our delicious selection of food and drinks, crafted with care and passion.
          </p>
        </div>

        {/* Food/Drink/Happy Hours Toggle */}
        <div className="mb-8 md:mb-10 flex justify-center">
          <div role="group" aria-label="Menu sections" className="inline-flex flex-wrap sm:flex-nowrap justify-center bg-[#111111] border-2 border-white/10 rounded-2xl p-1.5 sm:p-2 gap-1.5 sm:gap-2 shadow-2xl max-w-full">
            <button
              type="button"
              aria-pressed={selectedType === 'food'}
              onClick={() => handleTabChange('food')}
              className={`flex items-center gap-2 sm:gap-3 px-4 sm:px-6 md:px-10 py-3.5 sm:py-4 md:py-5 rounded-xl font-semibold min-h-[48px] sm:min-h-[52px] relative overflow-hidden ${selectedType === 'food'
                  ? 'bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-black shadow-lg shadow-[#F59E0B]/35 scale-105'
                  : 'text-[#D1D5DB] hover:text-[#F59E0B]'
                }`}
            >
              <ChefHat aria-hidden="true" className={`h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 ${selectedType === 'food' ? 'scale-110' : ''}`} />
              <span className="text-sm sm:text-base md:text-lg whitespace-nowrap">Food</span>
            </button>
            <button
              type="button"
              aria-pressed={selectedType === 'drink'}
              onClick={() => handleTabChange('drink')}
              className={`flex items-center gap-2 sm:gap-3 px-4 sm:px-6 md:px-10 py-3.5 sm:py-4 md:py-5 rounded-xl font-semibold min-h-[48px] sm:min-h-[52px] relative overflow-hidden ${selectedType === 'drink'
                  ? 'bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-black shadow-lg shadow-[#F59E0B]/35 scale-105'
                  : 'text-[#D1D5DB] hover:text-[#F59E0B]'
                }`}
            >
              <Wine aria-hidden="true" className={`h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 ${selectedType === 'drink' ? 'scale-110' : ''}`} />
              <span className="text-sm sm:text-base md:text-lg whitespace-nowrap">Drinks</span>
            </button>
            <button
              type="button"
              aria-pressed={selectedType === 'happy-hour'}
              onClick={() => handleTabChange('happy-hour')}
              className={`flex items-center gap-2 sm:gap-3 px-4 sm:px-6 md:px-10 py-3.5 sm:py-4 md:py-5 rounded-xl font-semibold min-h-[48px] sm:min-h-[52px] relative overflow-hidden ${selectedType === 'happy-hour'
                  ? 'bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-black shadow-lg shadow-[#F59E0B]/35 scale-105'
                  : 'text-[#D1D5DB] hover:text-[#F59E0B]'
                }`}
            >
              <Clock aria-hidden="true" className={`h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 ${selectedType === 'happy-hour' ? 'scale-110' : ''}`} />
              <span className="text-sm sm:text-base md:text-lg whitespace-nowrap">Happy Hours</span>
            </button>
          </div>
        </div>

        {/* Premium Category Selector with Inline Scroll Controls */}
        <div className="mb-8 md:mb-10 relative">
          <div className="flex items-center gap-2 md:gap-3 menu-categories-wrapper">
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => scrollCategories('left')}
                aria-label="Scroll categories left"
                className="shrink-0 h-10 w-10 rounded-full bg-[#141414] border border-[#F59E0B]/50 text-[#F59E0B] hover:bg-[#F59E0B] hover:text-black shadow-lg flex items-center justify-center transition-all"
              >
                <ChevronLeft aria-hidden="true" className="h-5 w-5" />
              </button>
            )}

            <div className="relative flex-1 min-w-0">
              {canScrollLeft && (
                <div aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-[#0b0b0b] to-transparent pointer-events-none z-10" />
              )}
              {canScrollRight && (
                <div aria-hidden="true" className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#0b0b0b] to-transparent pointer-events-none z-10" />
              )}

              <div
                ref={categoryScrollRef}
                className="overflow-x-auto py-2 px-1 scrollbar-hide"
                style={{
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                  WebkitOverflowScrolling: 'touch'
                }}
              >
                <div role="group" aria-label="Menu categories" className="flex items-center gap-2.5 md:gap-3 w-max mx-auto">
                  {filteredCategories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      aria-pressed={selectedCategoryId === category.id}
                      data-category-id={category.id}
                      onClick={() => setSelectedCategoryId(category.id)}
                      className={`relative whitespace-nowrap text-sm md:text-base px-5 md:px-7 py-2.5 md:py-3 rounded-xl font-semibold min-h-[44px] flex-shrink-0 transition-all ${selectedCategoryId === category.id
                          ? 'bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] text-black shadow-[0_6px_20px_rgba(245,158,11,0.35)]'
                          : 'bg-[#111111] border border-white/10 text-[#D1D5DB] hover:bg-[#F59E0B]/10 hover:border-[#F59E0B]/40 hover:text-[#F59E0B]'
                        }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {canScrollRight && (
              <button
                type="button"
                onClick={() => scrollCategories('right')}
                aria-label="Scroll categories right"
                className="shrink-0 h-10 w-10 rounded-full bg-[#141414] border border-[#F59E0B]/50 text-[#F59E0B] hover:bg-[#F59E0B] hover:text-black shadow-lg flex items-center justify-center transition-all"
              >
                <ChevronRight aria-hidden="true" className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Sleek Sliding Thumb Indicator */}
          {canScroll && (
            <div className="mt-3 max-w-md mx-auto px-4 md:px-0">
              <div className="relative h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="absolute top-0 h-full bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] transition-all duration-200 ease-out"
                  style={{
                    width: `${thumbWidthPct}%`,
                    left: `${scrollProgress * (100 - thumbWidthPct)}%`,
                  }}
                />
              </div>

              {/* Scroll hint text (only on mobile) */}
              <div className="mt-2 flex items-center justify-center gap-1.5 md:hidden text-xs text-[#F59E0B] font-medium">
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Swipe to see more</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
            </div>
          )}
        </div>

        {/* Selected Category Info */}
        {selectedCategory && (
          <div className="mb-8 md:mb-10 pb-5 border-b border-white/10">
            <h2 className="text-2xl md:text-3xl font-bold mb-3 text-gradient-amber" style={{
              fontFamily: "'Playfair Display', serif",
              letterSpacing: '0.5px',
              fontWeight: 700
            }}>{selectedCategory.name}</h2>
            {selectedCategory.description && (
              <p className="body-text text-sm md:text-base max-w-3xl opacity-80">{selectedCategory.description}</p>
            )}
          </div>
        )}

        {/* Menu Items Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
            {filteredItems.map((item, index) => {
              const price = item.menu_item_variants && item.menu_item_variants.length > 0
                ? item.menu_item_variants[0].price
                : item.base_price || 0

              return (
                <Link
                  key={item.id}
                  href={`/menu/${item.id}`}
                  className="menu-item-card-premium group rounded-lg md:rounded-xl relative bg-[#111111] border border-white/10 overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_15px_40px_rgba(0,0,0,0.5)] hover:border-[#F59E0B]/60 flex flex-col justify-end min-h-[180px] sm:min-h-[200px] md:min-h-[220px] block cursor-pointer"
                >
                  {/* Top gradient overlay to remove dead space */}
                  <div className="absolute inset-0 pointer-events-none" style={{
                    background: 'radial-gradient(120% 60% at 50% 0%, rgba(245,158,11,0.08), transparent 60%)'
                  }}></div>

                  {/* Diagonal shine effect on hover */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{
                    background: 'linear-gradient(135deg, transparent 40%, rgba(245,158,11,0.08), transparent 60%)'
                  }}></div>
                  {/* Image Section */}
                  {item.image_path ? (
                    <div className="aspect-[4/3] relative overflow-hidden rounded-t-lg md:rounded-t-xl group-hover:rounded-t-lg md:group-hover:rounded-t-xl transition-all duration-300 flex-shrink-0">
                      <SupabaseImage
                        src={item.image_path}
                        alt={item.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                        bucket="menu-items"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                      {item.is_featured && (
                        <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 bg-[#F59E0B] text-black px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-[9px] sm:text-[10px] font-bold shadow-lg backdrop-blur-sm z-10">
                          Featured
                        </span>
                      )}
                      {item.is_veg && (
                        <span className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 bg-green-700 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-[9px] sm:text-[10px] font-bold flex items-center gap-1 shadow-lg backdrop-blur-sm z-10">
                          <Leaf aria-hidden="true" className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                          Veg
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="aspect-[4/3] bg-gradient-to-br from-[#111111] to-[#0a0a0a] relative flex items-center justify-center rounded-t-lg md:rounded-t-xl flex-shrink-0" style={{
                      background: 'linear-gradient(135deg, #111111 0%, #0a0a0a 100%), linear-gradient(135deg, transparent 40%, rgba(245,158,11,0.03), transparent 60%)'
                    }}>
                      {item.is_featured && (
                        <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 bg-[#F59E0B] text-black px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-[9px] sm:text-[10px] font-bold shadow-lg z-10">
                          Featured
                        </span>
                      )}
                      {item.is_veg && (
                        <span className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 bg-green-700 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded text-[9px] sm:text-[10px] font-bold flex items-center gap-1 shadow-lg z-10">
                          <Leaf aria-hidden="true" className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                          Veg
                        </span>
                      )}
                      {/* Gold line divider instead of icon */}
                      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#F59E0B]/30 to-transparent"></div>
                    </div>
                  )}

                  {/* Content Section with proper structure */}
                  <div className="relative z-10">
                    {/* Micro separator */}
                    <div className="border-t border-white/6 mx-2 sm:mx-3 md:mx-4"></div>

                    <div className="p-2.5 sm:p-3 md:p-4 pt-2.5 sm:pt-3 md:pt-4">
                      {/* Name and Price on same row */}
                      <div className="flex items-start justify-between gap-2 group-hover:text-[#F59E0B] transition-colors duration-300">
                        <h3
                          className="flex-1 text-xs sm:text-sm md:text-[0.9rem] leading-[1.3] font-semibold text-[#f5f5f5] break-words"
                          style={{
                            fontFamily: "'Inter', sans-serif",
                            fontWeight: 600,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            lineHeight: '1.3'
                          }}
                        >
                          {item.name}
                        </h3>
                        <span
                          className="text-sm sm:text-base md:text-lg font-bold text-[#fbbf24] whitespace-nowrap flex-shrink-0 transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                          style={{
                            fontWeight: 700
                          }}
                        >
                          ${price.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-16 md:py-20">
            <div className="max-w-md mx-auto bg-[#111111] rounded-2xl shadow-2xl p-8 border border-white/10">
              <UtensilsCrossed aria-hidden="true" className="h-14 w-14 md:h-16 md:w-16 text-[#F59E0B] mx-auto mb-4 opacity-60" />
              <p className="body-text text-center text-sm md:text-base text-gray-300">
                {selectedCategory
                  ? `No items available in ${selectedCategory.name} category.`
                  : 'No menu items available at the moment.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

