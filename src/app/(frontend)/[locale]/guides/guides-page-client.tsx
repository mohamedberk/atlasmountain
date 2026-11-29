'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Search, SlidersHorizontal, ChevronDown, Users, MessageCircle, Wand2, ShieldCheck, Heart, Star, Award } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { GuidesGrid } from '@/components/guides/guides-grid'
import { FAQSection } from '@/components/sections/faq-section'
import { resolveLanguageLabel } from '@/lib/guide-languages'
import type { Guide, Category, Media } from '@/payload-types'

const ACCENT_GREEN = '#ff2828'
const HERO_IMAGE = 'https://images.unsplash.com/photo-1548018560-4cb48a8837c1?q=80&w=2400&auto=format&fit=crop'

const LANGUAGES = [
  'English', 'Francais', 'Espanol', 'German', 'Arabic', 'Italian',
  'Portuguese', 'Dutch', 'Russian', 'Chinese', 'Japanese',
]

const CTA_IMAGE = 'https://images.unsplash.com/photo-1560789590-ee4cc7125967?q=80&w=1600&auto=format&fit=crop'

// Icon mapping for CMS-selected trust-point icons
const iconMap: Record<string, typeof Users> = {
  users: Users,
  messageCircle: MessageCircle,
  wand: Wand2,
  shieldCheck: ShieldCheck,
  heart: Heart,
  star: Star,
  award: Award,
}

function getImageUrl(image: Media | string | number | null | undefined, fallback: string): string {
  if (!image) return fallback
  if (typeof image === 'string') return image
  if (typeof image === 'number') return fallback
  return image.externalUrl || image.url || fallback
}

interface Props {
  guides: Guide[]
  regions: Category[]
  cmsData?: any
}

export function GuidesPageClient({ guides, regions, cmsData }: Props) {
  const tCommon = useTranslations('common')
  const tPage = useTranslations('guidesPage')

  const hero = cmsData?.hero || {}
  const trust = cmsData?.trust || {}
  const cta = cmsData?.cta || {}
  const faq = cmsData?.faq || {}

  const heroImageUrl = getImageUrl(hero.heroImage, HERO_IMAGE)
  const ctaImageUrl = getImageUrl(cta.image, CTA_IMAGE)

  const [activeRegion, setActiveRegion] = useState('all')
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([])
  const [filtersOpen, setFiltersOpen] = useState(false)

  const languagesInUse = useMemo(() => {
    const set = new Set<string>()
    guides.forEach((g) => g.languagesSpoken?.forEach((l) => set.add(resolveLanguageLabel(l))))
    const known = LANGUAGES.filter((lang) => set.has(lang))
    const custom = Array.from(set).filter((lang) => !LANGUAGES.includes(lang)).sort()
    return [...known, ...custom]
  }, [guides])

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    )
  }

  const displayRegions = [
    { id: 'all', name: tPage('allGuides'), slug: 'all' },
    ...regions.map((r) => ({ id: String(r.id), name: r.name, slug: r.slug })),
  ]

  const filteredGuides = useMemo(() => {
    let result = [...guides]

    if (activeRegion !== 'all') {
      result = result.filter((g) =>
        g.regions?.some((r) => (typeof r === 'object' ? String(r.id) : String(r)) === activeRegion)
      )
    }

    if (selectedLanguages.length > 0) {
      result = result.filter((g) =>
        g.languagesSpoken?.some((l) => selectedLanguages.includes(resolveLanguageLabel(l)))
      )
    }

    result.sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1
      if (!a.isFeatured && b.isFeatured) return 1
      return (a.displayOrder || 99) - (b.displayOrder || 99)
    })

    return result
  }, [guides, activeRegion, selectedLanguages])

  const defaultTrustPoints = [
    { icon: 'users', title: tPage('trustPoint1Title'), description: tPage('trustPoint1Text') },
    { icon: 'messageCircle', title: tPage('trustPoint2Title'), description: tPage('trustPoint2Text') },
    { icon: 'wand', title: tPage('trustPoint3Title'), description: tPage('trustPoint3Text') },
    { icon: 'shieldCheck', title: tPage('trustPoint4Title'), description: tPage('trustPoint4Text') },
  ]
  const trustPoints = (trust.points?.length > 0 ? trust.points : defaultTrustPoints).map(
    (p: { icon?: string | null; title: string; description: string }) => ({
      icon: iconMap[p.icon || ''] || Users,
      title: p.title,
      text: p.description,
    })
  )

  const defaultFaqItems = [
    { question: tPage('faq1Question'), answer: tPage('faq1Answer') },
    { question: tPage('faq2Question'), answer: tPage('faq2Answer') },
    { question: tPage('faq3Question'), answer: tPage('faq3Answer') },
    { question: tPage('faq4Question'), answer: tPage('faq4Answer') },
    { question: tPage('faq5Question'), answer: tPage('faq5Answer') },
    { question: tPage('faq6Question'), answer: tPage('faq6Answer') },
    { question: tPage('faq7Question'), answer: tPage('faq7Answer') },
  ]
  const faqItems = faq.items?.length > 0 ? faq.items : defaultFaqItems

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Banner — diagonal split, brand colors */}
      <section className="relative overflow-hidden" style={{ backgroundColor: ACCENT_GREEN }}>
        <div className="max-w-7xl mx-auto relative lg:min-h-[460px]">
          {/* Photo — desktop: absolutely fills the full band height, top to bottom */}
          <div
            className="absolute inset-y-0 right-0 w-1/2 hidden lg:block"
            style={{ clipPath: 'polygon(12% 0, 100% 0, 100% 100%, 0 100%)' }}
          >
            <Image
              src={heroImageUrl}
              alt="Marrakech medina architecture"
              fill
              priority
              sizes="50vw"
              className="object-cover"
            />
          </div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative z-10 lg:w-1/2 flex flex-col justify-center px-6 sm:px-10 lg:px-12 pt-24 sm:pt-28 lg:pt-28 pb-8 sm:pb-10 lg:pb-14 lg:min-h-[460px]"
          >
            <h1 className="font-helvetica text-[1.75rem] leading-tight sm:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-4 max-w-md">
              {hero.title || tPage('heroTitle')}
            </h1>
            <p className="text-white/90 text-sm sm:text-lg max-w-sm mb-6 sm:mb-8">
              {hero.description || tPage('heroDescription')}
            </p>
            <a
              href="#guides-grid"
              className="inline-flex w-full sm:w-fit items-center justify-center px-8 py-3 rounded-full border-2 border-white text-white font-semibold hover:bg-white hover:text-[#ff2828] transition-colors duration-300"
            >
              {hero.ctaText || tPage('heroCta')}
            </a>
          </motion.div>

          {/* Photo — mobile, no clip, in normal flow below text */}
          <div className="relative h-56 sm:h-64 lg:hidden">
            <Image
              src={heroImageUrl}
              alt="Marrakech medina architecture"
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Filters + Grid */}
      <section id="guides-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-5 lg:gap-10">
          {/* Sidebar Filters — collapsible below lg */}
          <aside className="lg:sticky lg:top-24 lg:self-start bg-[#fafaf9] rounded-2xl border border-neutral-100">
            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              aria-expanded={filtersOpen}
              className="lg:pointer-events-none w-full flex items-center justify-between gap-3 p-4 lg:p-5 lg:pb-0"
            >
              <span className="flex items-center gap-2 font-helvetica text-base lg:text-lg font-bold text-neutral-900">
                <SlidersHorizontal className="w-4 h-4 lg:hidden" />
                {tPage('filtersHeading')}
                {selectedLanguages.length > 0 && (
                  <span
                    className="lg:hidden min-w-5 h-5 px-1.5 rounded-full text-xs font-semibold text-white inline-flex items-center justify-center"
                    style={{ backgroundColor: ACCENT_GREEN }}
                  >
                    {selectedLanguages.length}
                  </span>
                )}
              </span>
              <ChevronDown className={`w-5 h-5 text-neutral-500 transition-transform lg:hidden ${filtersOpen ? 'rotate-180' : ''}`} />
            </button>

            {languagesInUse.length > 0 && (
              <div className={`${filtersOpen ? 'block' : 'hidden'} lg:block px-4 pb-4 lg:px-5 lg:pb-5 lg:mt-5`}>
                <div className="border-t border-neutral-100 pt-4 lg:pt-5">
                  <h3 className="font-helvetica font-semibold text-sm text-neutral-900 mb-3">{tPage('languageFilterHeading')}</h3>
                  {/* chips on mobile */}
                  <div className="flex flex-wrap gap-2 lg:hidden">
                    {languagesInUse.map((lang) => {
                      const checked = selectedLanguages.includes(lang)
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => toggleLanguage(lang)}
                          aria-pressed={checked}
                          className={`px-3.5 py-2 rounded-full text-sm border transition-colors ${
                            checked ? 'text-white border-transparent' : 'bg-white text-neutral-700 border-neutral-200'
                          }`}
                          style={checked ? { backgroundColor: ACCENT_GREEN } : {}}
                        >
                          {lang}
                        </button>
                      )
                    })}
                  </div>
                  {/* checkboxes on desktop */}
                  <div className="hidden lg:block space-y-2.5">
                    {languagesInUse.map((lang) => {
                      const checked = selectedLanguages.includes(lang)
                      return (
                        <label key={lang} className="w-full flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleLanguage(lang)}
                            className="w-4 h-4 rounded border-neutral-300 text-[#ff2828] focus:ring-[#ff2828]/20"
                          />
                          <span className="text-sm text-neutral-700">{lang}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}
          </aside>

          {/* Grid */}
          <div>
            {/* Region Pills */}
            <div className="flex lg:flex-wrap items-center gap-2 mb-5 sm:mb-6 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {displayRegions.map((region) => (
                <button
                  key={region.id}
                  onClick={() => setActiveRegion(region.id)}
                  className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    activeRegion === region.id
                      ? 'text-white shadow-sm'
                      : 'bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200'
                  }`}
                  style={activeRegion === region.id ? { backgroundColor: ACCENT_GREEN } : {}}
                >
                  {region.name}
                </button>
              ))}
            </div>

            <h2 className="font-helvetica text-xl sm:text-2xl text-neutral-900 mb-4">
              {tPage('guidesCount', { count: filteredGuides.length })}
            </h2>

            {filteredGuides.length > 0 ? (
              <GuidesGrid guides={filteredGuides} />
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20 bg-[#fafaf9] rounded-2xl">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{ backgroundColor: `${ACCENT_GREEN}15` }}>
                  <Search className="w-8 h-8" style={{ color: ACCENT_GREEN }} />
                </div>
                <h3 className="font-helvetica text-xl font-bold text-neutral-900 mb-2">{tPage('noGuidesFound')}</h3>
                <p className="text-neutral-500 mb-6">{tPage('tryAdjustingFilters')}</p>
                <button
                  onClick={() => {
                    setActiveRegion('all')
                    setSelectedLanguages([])
                  }}
                  className="px-6 py-3 rounded-xl text-white font-semibold transition-colors"
                  style={{ backgroundColor: ACCENT_GREEN }}
                >
                  {tCommon('clearFilters')}
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Why licensing matters — honest trust content (SEO) */}
      <section className="py-10 md:py-20" style={{ backgroundColor: `${ACCENT_GREEN}08` }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10 md:mb-14">
            <div className="max-w-2xl">
              <h2 className="font-helvetica text-2xl sm:text-3xl text-neutral-900 mb-3">
                {trust.heading || tPage('trustHeading')}
              </h2>
              <p className="text-neutral-600 text-sm sm:text-base leading-relaxed">
                {trust.intro || tPage('trustIntro')}
              </p>
            </div>
            <a
              href="#guides-grid"
              className="shrink-0 inline-flex w-full sm:w-fit items-center justify-center px-6 py-3 rounded-full text-white font-semibold transition-opacity hover:opacity-90"
              style={{ backgroundColor: ACCENT_GREEN }}
            >
              {trust.ctaText || tPage('trustCta')}
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {trustPoints.map((point: { icon: typeof Users; title: string; text: string }) => (
              <div key={point.title} className="rounded-2xl p-5 sm:p-6" style={{ backgroundColor: `${ACCENT_GREEN}0A` }}>
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 sm:mb-6"
                  style={{ backgroundColor: `${ACCENT_GREEN}15` }}
                >
                  <point.icon className="w-6 h-6" style={{ color: ACCENT_GREEN }} />
                </div>
                <h3 className="font-helvetica text-lg font-bold mb-2 text-neutral-900">{point.title}</h3>
                <p className="text-sm leading-relaxed text-neutral-600">{point.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-20">
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-neutral-900">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-0 items-center p-6 sm:p-12 lg:p-14">
            <div>
              <h2 className="font-helvetica text-2xl sm:text-3xl font-bold text-white mb-4 max-w-md">
                {cta.heading || tPage('ctaHeading')}
              </h2>
              <p className="text-neutral-300 text-sm sm:text-base leading-relaxed max-w-sm mb-8">
                {cta.description || tPage('ctaDescription')}
              </p>
              <a
                href="#guides-grid"
                className="inline-flex w-full sm:w-fit items-center justify-center px-8 py-3 rounded-full text-white font-semibold transition-opacity hover:opacity-90"
                style={{ backgroundColor: ACCENT_GREEN }}
              >
                {cta.buttonText || tPage('ctaButton')}
              </a>
            </div>
            <div className="relative h-48 sm:h-72 lg:h-80 rounded-xl sm:rounded-2xl overflow-hidden">
              <Image
                src={ctaImageUrl}
                alt="A mule trail through the Atlas Mountains near Imlil"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <FAQSection
        faqData={{
          title: faq.title || tPage('faqTitle'),
          titleHighlight: faq.titleHighlight || tPage('faqTitleHighlight'),
          description: faq.description || tPage('faqDescription'),
          items: faqItems,
        }}
        headingFontClassName="font-helvetica"
      />
    </div>
  )
}
