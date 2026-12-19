'use client'

import { useState, useEffect } from 'react'
import { ArrowUp } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true)
      } else {
        setIsVisible(false)
      }
    }

    window.addEventListener('scroll', toggleVisibility)
    return () => window.removeEventListener('scroll', toggleVisibility)
  }, [])

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <>
      {isVisible && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-50 bg-[#F59E0B] hover:bg-[#D97706] text-black p-4 rounded-full shadow-2xl hover:shadow-[#F59E0B]/50 transition-all duration-300 hover:scale-110 hover-glow-amber animate-fade-in-up"
          aria-label="Scroll to top"
          style={{
            animation: 'fadeInUp 0.5s ease-out',
          }}
        >
          <ArrowUp aria-hidden="true" className="h-6 w-6 transition-transform duration-300 group-hover:-translate-y-1" />
        </button>
      )}
    </>
  )
}

