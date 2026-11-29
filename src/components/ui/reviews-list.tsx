'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import useEmblaCarousel from 'embla-carousel-react'
import { useTranslations } from 'next-intl'
import { ReviewCard } from './review-card'
import type { GuideReview } from '@/payload-types'

const ACCENT_GREEN = '#ff2828'

interface ReviewsListProps {
  reviews: GuideReview[]
  guideName: string
}

export function ReviewsList({ reviews, guideName }: ReviewsListProps) {
  const tDetail = useTranslations('guideDetail')

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    loop: false,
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

  if (reviews.length === 0) {
    return (
      <p className="text-sm text-neutral-500 italic">
        {tDetail('noReviewsYet', { name: guideName })}
      </p>
    )
  }

  return (
    <div className="relative">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex -ml-4">
          {reviews.map((review) => (
            <div key={review.id} className="min-w-0 shrink-0 grow-0 basis-full sm:basis-1/2 pl-4 flex">
              <ReviewCard
                review={review}
                readMoreLabel={tDetail('readMore')}
                showLessLabel={tDetail('showLess')}
                className="h-full flex flex-col"
              />
            </div>
          ))}
        </div>
      </div>

      {(canScrollPrev || canScrollNext) && (
        <div className="flex items-center justify-end gap-2 mt-4">
          <button
            onClick={scrollPrev}
            disabled={!canScrollPrev}
            aria-label={tDetail('reviewsPrev')}
            className="w-9 h-9 rounded-full border border-neutral-200 bg-white flex items-center justify-center text-neutral-700 transition-all hover:bg-neutral-50 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={scrollNext}
            disabled={!canScrollNext}
            aria-label={tDetail('reviewsNext')}
            className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ backgroundColor: ACCENT_GREEN }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}
