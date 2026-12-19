'use client'

import { useState, useEffect, useRef } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import SupabaseImage from '@/components/SupabaseImage'

interface GalleryClientProps {
  initialImages: any[]
}

export default function GalleryClient({ initialImages }: GalleryClientProps) {
  const [selectedImage, setSelectedImage] = useState<number | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)

  const categories = ['all', 'food', 'ambience', 'events', 'parties', 'other']

  const categoryLabels: Record<string, string> = {
    all: 'All',
    food: 'Food',
    ambience: 'Ambience',
    events: 'Events',
    parties: 'Parties',
    other: 'Other'
  }
  const [activeCategory, setActiveCategory] = useState('all')

  const filteredImages = activeCategory === 'all'
    ? initialImages
    : initialImages.filter(img => img.category === activeCategory)

  const closeModal = () => {
    setSelectedImage(null)
    requestAnimationFrame(() => {
      triggerRef.current?.focus()
    })
  }

  useEffect(() => {
    if (selectedImage === null) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeModal()
        return
      }
      if (e.key === 'ArrowLeft' && filteredImages.length > 1) {
        e.preventDefault()
        setSelectedImage((prev) =>
          prev === null ? null : (prev - 1 + filteredImages.length) % filteredImages.length
        )
        return
      }
      if (e.key === 'ArrowRight' && filteredImages.length > 1) {
        e.preventDefault()
        setSelectedImage((prev) =>
          prev === null ? null : (prev + 1) % filteredImages.length
        )
        return
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (!dialogRef.current.contains(document.activeElement)) {
          e.preventDefault()
          first.focus()
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedImage, filteredImages.length])

  return (
    <div className="section-bg-primary section-spacing">
      <div className="container-global">
        <div className="text-center mb-8 md:mb-12 animate-fade-in">
          <h1 className="section-title mb-4 text-gradient-amber">GALLERY</h1>
          <div className="section-divider-enhanced mb-6"></div>
          <p className="body-text max-w-3xl mx-auto text-lg opacity-90">
            Take a look at our food, ambience, and events through our photo gallery.
          </p>
        </div>

        {/* Category Filter */}
        <div role="group" aria-label="Gallery category filter" className="flex flex-wrap gap-2.5 md:gap-3 justify-center mb-8 md:mb-10">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all ${activeCategory === category
                ? 'bg-[#F59E0B] text-black'
                : 'bg-[#111111] border border-white/10 text-[#D1D5DB] hover:bg-[#F59E0B]/10 hover:border-[#F59E0B]/40 hover:text-[#F59E0B]'
                }`}
            >
              {categoryLabels[category] || category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        {/* Image Grid */}
        {filteredImages.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3 lg:gap-4">
            {filteredImages.map((image, index) => (
              <button
                key={image.id}
                type="button"
                aria-label={`View photo: ${image.caption || `${image.category || 'Restaurant'} photo ${index + 1} at Good Times Bar & Grill`}`}
                className="gallery-item-card cursor-pointer aspect-square animate-fade-in-up-enhanced group card-hover-premium w-full text-left overflow-hidden"
                style={{ animationDelay: `${index * 0.05}s` }}
                onClick={(e) => {
                  triggerRef.current = e.currentTarget
                  setSelectedImage(index)
                }}
              >
                {image.image_path ? (
                  <div className="h-full w-full relative">
                    <SupabaseImage
                      src={image.image_path}
                      alt={image.caption || `${image.category || 'Restaurant'} photo ${index + 1} at Good Times Bar & Grill`}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                      bucket="gallery"
                    />
                  </div>
                ) : (
                  <div className="h-full w-full bg-[#111111] flex items-center justify-center">
                    <span className="body-text text-xs md:text-sm">{image.caption || 'Image'}</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 md:py-16 lg:py-20">
            <div className="card-dark p-6 md:p-8 lg:p-12 max-w-md mx-auto">
              <p className="body-text font-medium text-sm md:text-base">No images in this category yet.</p>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selectedImage !== null && filteredImages[selectedImage] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={filteredImages[selectedImage].caption || 'Enlarged gallery photo'}
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-2 md:p-4 animate-fade-in"
          onClick={closeModal}
        >
          <div
            ref={dialogRef}
            className="relative max-w-5xl w-full max-h-full card-dark p-2 md:p-4 lg:p-6 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close image preview"
              className="absolute top-2 md:top-4 right-2 md:right-4 text-white hover:text-[#F59E0B] z-10 bg-black/75 border border-white/20 rounded-full p-2 transition-colors touch-manipulation"
              onClick={closeModal}
            >
              <X aria-hidden="true" className="h-5 w-5 md:h-6 md:w-6 lg:h-7 lg:w-7" />
            </button>
            {filteredImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setSelectedImage((prev) =>
                      prev === null ? null : (prev - 1 + filteredImages.length) % filteredImages.length
                    )
                  }
                  className="absolute left-3 md:left-5 top-1/2 -translate-y-1/2 z-10 bg-black/75 hover:bg-black border border-white/30 text-white hover:text-[#F59E0B] rounded-full p-2 md:p-3 transition-colors touch-manipulation"
                >
                  <ChevronLeft aria-hidden="true" className="h-5 w-5 md:h-6 md:w-6" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() =>
                    setSelectedImage((prev) =>
                      prev === null ? null : (prev + 1) % filteredImages.length
                    )
                  }
                  className="absolute right-3 md:right-5 top-1/2 -translate-y-1/2 z-10 bg-black/75 hover:bg-black border border-white/30 text-white hover:text-[#F59E0B] rounded-full p-2 md:p-3 transition-colors touch-manipulation"
                >
                  <ChevronRight aria-hidden="true" className="h-5 w-5 md:h-6 md:w-6" />
                </button>
              </>
            )}
            {filteredImages[selectedImage]?.image_path ? (
              <div className="w-full h-full relative aspect-video max-h-[85vh]">
                <SupabaseImage
                  src={filteredImages[selectedImage].image_path}
                  alt={
                    filteredImages[selectedImage].caption ||
                    `${filteredImages[selectedImage].category || 'Restaurant'} gallery photo at Good Times Bar & Grill`
                  }
                  fill
                  className="object-contain"
                  bucket="gallery"
                />
              </div>
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center aspect-video max-h-[85vh]">
                <span className="text-gray-200 text-sm md:text-lg">
                  {filteredImages[selectedImage]?.caption || 'Image'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

