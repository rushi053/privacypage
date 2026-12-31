// Data-driven platform pages. One JSON per platform in src/content/platforms.
// Schema enforced at build time by scripts/validate-platforms.mjs (prebuild).
// Adding a platform = dropping a new JSON file in that folder; routing,
// sitemap and llms links pick it up automatically.
import fs from 'node:fs'
import path from 'node:path'

export interface SourcedRule { title: string; text: string; sourceUrl: string }
export interface PlatformSdk { name: string; dataCollected: string[]; sourceUrl: string; note?: string }
export interface GuideLink { href: string; label: string }
export interface GuideTableRow {
  provider: string
  receives: string[]
  app: string[]
  purposes: string[]
  sources: GuideLink[]
}
export type GuideBlock =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'sources'; links: GuideLink[] }
  | { type: 'cta'; href: string; label: string }
  | { type: 'clauses'; items: { heading: string; text: string }[] }
  | { type: 'table'; caption: string; columns: string[]; rows: GuideTableRow[]; note?: string }
export interface PlatformGuide {
  eyebrow: string
  updatedOn: string
  sourcesCheckedOn: string
  publishedOn: string
  sidebar: string
  officialLinks: { before: string; links: GuideLink[]; between: string; after: string }
  sections: { title: string; blocks: GuideBlock[]; sources?: string[] }[]
}
export interface PlatformPage {
  slug: string
  name: string
  h1: string
  metaTitle: string
  metaDescription: string
  answer: string
  /** Only iOS and Android have dedicated templates; all others use the general app policy. */
  templateAvailability: 'ios' | 'android' | 'general'
  storeRule: { store: string; title: string; quote: string; sourceUrl: string; verifiedOn: string }
  additionalRules: SourcedRule[]
  sdks: PlatformSdk[]
  whereToPaste: string[]
  whereToPasteSource?: string
  sampleClause: { heading: string; text: string }
  faqs: { q: string; a: string }[]
  related: { href: string; label: string }[]
  /** Optional long-form guide layout (currently /for/apps-with-payments). */
  guide?: PlatformGuide
  /** Optional sentence with markdown links, shown above the Related list. */
  relatedNote?: string
}

const DIR = path.join(process.cwd(), 'src/content/platforms')

export const platformPages: PlatformPage[] = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith('.json'))
  .sort()
  .map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')) as PlatformPage)

export function getPlatformPage(slug: string) {
  return platformPages.find((p) => p.slug === slug)
}
