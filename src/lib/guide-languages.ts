import type { Guide } from '@/payload-types'

type LanguageRow = NonNullable<Guide['languagesSpoken']>[number]

/**
 * A guide's `languagesSpoken` rows store a fixed `language` select value, plus
 * an optional `customLanguage` free-text field used only when `language` is
 * `'other'`. Every place that displays or filters by language should read
 * through this instead of `row.language` directly, so a custom entry shows
 * its typed-in name rather than the literal value "other".
 */
export function resolveLanguageLabel(row: LanguageRow): string {
  if (row.language === 'other') {
    return row.customLanguage?.trim() || 'Other'
  }
  return row.language
}

export function getGuideLanguages(guide: Pick<Guide, 'languagesSpoken'>): string[] {
  return (guide.languagesSpoken || []).map(resolveLanguageLabel).filter(Boolean)
}
