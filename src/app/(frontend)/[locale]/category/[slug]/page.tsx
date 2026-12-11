import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { setRequestLocale, getTranslations } from 'next-intl/server'
import { getCategoryBySlug, getActivitiesByCategory, getCategories, getActivitiesSearchIndex } from '@/lib/payload'
import { CategoryPageClient } from './category-page-client'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import type { Category, Activity } from '@/payload-types'
import { defaultLocale, type Locale } from '@/i18n/config'
import { SITE_URL } from '@/lib/site-url'

// Revalidate every hour as fallback (on-demand revalidation is primary)
export const revalidate = 3600

interface Props {
  params: Promise<{ locale: string; slug: string }>
}

// Generate static params for all activity categories
export async function generateStaticParams() {
  const categories = await getCategories('activity', 'en')
  return categories.docs.map((category) => ({
    slug: category.slug,
  }))
}

// Generate metadata for SEO
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  const typedLocale = (locale as Locale) || defaultLocale

  const category = await getCategoryBySlug(slug, typedLocale) as Category | null
  const tCategory = await getTranslations({ locale: typedLocale, namespace: 'categoryPage' })

  if (!category) {
    return {
      title: `${tCategory('notFoundTitle')} | Atlas Mountain Visit`,
    }
  }

  const imageUrl = typeof category.image === 'string'
    ? category.image
    : typeof category.image === 'number'
    ? '/og-image.jpg'
    : category.image?.url || '/og-image.jpg'

  const seo = (category as any).seo
  const metaTitle = seo?.metaTitle || `${category.name} | Atlas Mountain Visit`
  const metaDescription = seo?.metaDescription || category.description || tCategory('defaultMetaDescription', { name: category.name })

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: seo?.keywords || undefined,
    openGraph: {
      title: metaTitle,
      description: seo?.metaDescription || category.description || tCategory('defaultOgDescription', { name: category.name }),
      images: [imageUrl],
      locale: locale,
      type: 'website',
    },
    alternates: {
      canonical: `${SITE_URL}/${locale}/category/${slug}`,
      languages: {
        en: `/en/category/${slug}`,
        fr: `/fr/category/${slug}`,
        es: `/es/category/${slug}`,
        cs: `/cs/category/${slug}`,
      },
    },
  }
}

export default async function CategoryPage({ params }: Props) {
  const { locale, slug } = await params
  const typedLocale = (locale as Locale) || defaultLocale

  setRequestLocale(locale)

  // Fetch category and its activities in parallel
  const [category, activitiesResult, searchIndex] = await Promise.all([
    getCategoryBySlug(slug, typedLocale),
    getActivitiesByCategory(slug, typedLocale),
    getActivitiesSearchIndex(),
  ])

  if (!category) {
    notFound()
  }

  const activities = activitiesResult.docs as Activity[]

  // Structured data for SEO
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.name,
    description: category.description,
    image: typeof category.image === 'string'
      ? category.image
      : typeof category.image === 'number'
      ? undefined
      : category.image?.url,
    numberOfItems: activities.length,
    itemListElement: activities.map((activity, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'TouristTrip',
        name: activity.title,
        description: activity.shortDescription,
        image: typeof activity.featuredImage === 'string'
          ? activity.featuredImage
          : typeof activity.featuredImage === 'number'
          ? undefined
          : activity.featuredImage?.url,
      },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main className="min-h-screen bg-[#f9f9fb]">
        <Navbar />
        <CategoryPageClient
          category={category as Category}
          activities={activities}
          locale={typedLocale}
          searchIndex={searchIndex}
        />
        <Footer />
      </main>
    </>
  )
}
