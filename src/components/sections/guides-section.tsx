'use client'

import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import useEmblaCarousel from 'embla-carousel-react'
import { useTranslations } from 'next-intl'
import { NavLink } from '@/components/ui/nav-link'
import { GuideCard } from '@/components/guides/guide-card'
import type { Guide } from '@/payload-types'

const ACCENT_GREEN = '#ff2828'

interface Props {
  guides: Guide[]
}

export function GuidesSection({ guides }: Props) {
  const t = useTranslations('guidesSection')

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    dragFree: true,
    containScroll: 'trimSnaps',
  })

  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setCanScrollPrev(emblaApi.canScrollPrev())
    setCanScrollNext(emblaApi.canScrollNext())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on('select', onSelect)
    emblaApi.on('reInit', onSelect)
  }, [emblaApi, onSelect])

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])

  if (!guides || guides.length === 0) return null

  // Homepage teaser — only a handful, not the full roster (that's what /guides is for)
  const displayGuides = guides.slice(0, 4)

  return (
    <section className="py-16 md:py-24 bg-[#fafaf9]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl text-neutral-900 mb-3">
              {t('title')} <span style={{ color: ACCENT_GREEN }}>{t('titleHighlight')}</span>
            </h2>
            <p className="text-lg text-neutral-600 max-w-xl">{t('description')}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="hidden md:block"
          >
            <NavLink
              href="/guides"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-medium hover:opacity-90 transition-all group"
              style={{ backgroundColor: ACCENT_GREEN }}
            >
              {t('seeAll')}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </NavLink>
          </motion.div>
        </div>

        {/* Arrows */}
        <div className="flex items-center justify-end gap-2 mb-4">
          <button
            onClick={scrollPrev}
            disabled={!canScrollPrev}
            aria-label={t('prev')}
            className="w-9 h-9 rounded-full border border-neutral-200 bg-white flex items-center justify-center text-neutral-700 transition-all hover:bg-neutral-50 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={scrollNext}
            disabled={!canScrollNext}
            aria-label={t('next')}
            className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ backgroundColor: ACCENT_GREEN }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Carousel */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative"
        >
          <div className="overflow-hidden cursor-grab active:cursor-grabbing" ref={emblaRef}>
            <div className="flex -mx-3">
              {displayGuides.map((guide, index) => (
                <div
                  key={guide.id}
                  className="flex-[0_0_100%] sm:flex-[0_0_55%] md:flex-[0_0_50%] lg:flex-[0_0_33.3333%] min-w-0 px-3"
                >
                  <GuideCard guide={guide} index={index} />
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="mt-8 flex justify-center md:hidden">
          <NavLink
            href="/guides"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-medium hover:opacity-90 transition-all group"
            style={{ backgroundColor: ACCENT_GREEN }}
          >
            {t('seeAll')}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </NavLink>
        </div>
      </div>
    </section>
  )
}
