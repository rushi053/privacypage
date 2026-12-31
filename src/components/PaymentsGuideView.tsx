import Link from 'next/link'
import { ClauseShell } from '@/components/ClauseShell'
import { Placeholders, FlatSidebarCard } from '@/components/GuideVisuals'
import type { PlatformPage, GuideBlock, GuideLink } from '@/lib/platforms'

// Long-form developer guide layout, used only by platform pages that define "guide".
// Same Clause chrome, palette and 8pt spacing as the standard platform page.

const linkClass = 'text-[#0F5C63] underline underline-offset-4 decoration-[#0F5C63]/40 hover:decoration-[#0F5C63]'

function ExternalIcon() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  )
}

function SmartLink({ href, children }: { href: string; children: React.ReactNode }) {
  if (href.startsWith('/')) return <Link href={href} className={linkClass}>{children}</Link>
  return <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>
}

// Inline **bold** and [label](href) only.
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) return <strong key={i} className="font-medium text-[#16181D]">{p.slice(2, -2)}</strong>
        const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (m) return <SmartLink key={i} href={m[2]}>{m[1]}</SmartLink>
        return <span key={i}>{p}</span>
      })}
    </>
  )
}

function Sources({ links }: { links: GuideLink[] }) {
  return (
    <p className="flex flex-wrap gap-x-6 gap-y-2 font-[family-name:var(--f-ui)] text-[14px]">
      {links.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 ${linkClass}`}>
          Source: {l.label} <ExternalIcon />
        </a>
      ))}
    </p>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-6 space-y-2">
      {items.map((it, i) => <li key={i}><Inline text={it} /></li>)}
    </ul>
  )
}

function Block({ block, n }: { block: GuideBlock; n: number }) {
  switch (block.type) {
    case 'p':
      return <p>{n === 5 ? <Placeholders text={block.text} /> : <Inline text={block.text} />}</p>
    case 'h3':
      return <h3 className="font-[family-name:var(--f-display)] text-[22px] leading-[1.3] pt-2">{block.text}</h3>
    case 'ul':
      return <Bullets items={block.items} />
    case 'ol':
      return (
        <ol className="space-y-4">
          {block.items.map((it, i) => (
            <li key={i} className="grid grid-cols-[40px_1fr]">
              <span className="font-[family-name:var(--f-mono)] text-[14px] leading-[1.9] text-[#0F5C63]">{n}.{i + 1}</span>
              <span><Inline text={it} /></span>
            </li>
          ))}
        </ol>
      )
    case 'sources':
      return <Sources links={block.links} />
    case 'cta':
      return (
        <p>
          <Link href={block.href} className="inline-flex items-center justify-center h-12 px-6 rounded-[8px] bg-[#0F5C63] text-white font-[family-name:var(--f-ui)] text-[16px] font-medium hover:bg-[#0B4A50]">{block.label}</Link>
        </p>
      )
    case 'clauses':
      return (
        <div className="space-y-8">
          {block.items.map((c, i) => (
            <figure key={c.heading} className="relative rounded-[8px] border border-[#16181D]/10 bg-white p-6 md:p-8">
              <p className="font-[family-name:var(--f-mono)] text-[12px] text-[#0F5C63] mb-4">§ {n}.{i + 1} · {c.heading}</p>
              <p><Placeholders text={c.text} /></p>
              <figcaption className="mt-6 font-[family-name:var(--f-ui)] text-[12px] text-[#16181D]/60">Illustrative wording, not legal advice.</figcaption>
            </figure>
          ))}
        </div>
      )
    case 'table':
      return (
        <div className="space-y-4">
          <div className="sm:overflow-x-auto sm:rounded-[8px] sm:border sm:border-[#16181D]/10 sm:bg-white" tabIndex={0} role="region" aria-label={block.caption}>
            <table role="table" className="block w-full sm:table sm:min-w-[880px] text-left font-[family-name:var(--f-ui)] text-[14px] leading-[1.5]">
              <caption className="max-sm:hidden caption-bottom px-4 py-4 text-left text-[12px] text-[#16181D]/60">{block.caption}</caption>
              <thead role="rowgroup" className="hidden sm:table-header-group text-[#16181D]/60">
                <tr role="row">{block.columns.map((c) => <th role="columnheader" key={c} scope="col" className="p-4 font-medium align-bottom">{c}</th>)}</tr>
              </thead>
              <tbody role="rowgroup" className="block space-y-4 sm:table-row-group sm:space-y-0">
                {block.rows.map((r) => (
                  <tr role="row" key={r.provider} className="block rounded-[8px] border border-[#16181D]/10 bg-white sm:table-row sm:rounded-none sm:border-0 sm:border-t align-top">
                    <th role="rowheader" scope="row" className="block p-4 border-b border-[#16181D]/10 sm:border-b-0 sm:table-cell text-[16px] sm:text-[14px] font-medium text-left">{r.provider}</th>
                    {[
                      { label: block.columns[1], items: r.receives },
                      { label: block.columns[2], items: r.app },
                      { label: block.columns[3], items: r.purposes },
                    ].map((cell) => (
                      <td role="cell" key={cell.label} className="block p-4 sm:table-cell">
                        <div className="mb-2 font-medium text-[#16181D]/60 sm:hidden">{cell.label}</div>
                        <ul className="space-y-2">{cell.items.map((d) => <li key={d}>{d}</li>)}</ul>
                      </td>
                    ))}
                    <td role="cell" className="block p-4 sm:table-cell">
                      <div className="mb-2 font-medium text-[#16181D]/60 sm:hidden">{block.columns[4]}</div>
                      <ul className="space-y-2">
                        {r.sources.map((s) => (
                          <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{s.label}</a></li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="sm:hidden px-4 font-[family-name:var(--f-ui)] text-[12px] leading-[1.5] text-[#16181D]/60">{block.caption}</p>
          {block.note && <p className="font-[family-name:var(--f-ui)] text-[14px] leading-[1.5] text-[#16181D]/70">{block.note}</p>}
        </div>
      )
  }
}

function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

export function PaymentsGuideView({ page }: { page: PlatformPage }) {
  const guide = page.guide!
  const url = `https://privacypage.io/for/${page.slug}`
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: page.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.h1,
    description: page.metaDescription,
    mainEntityOfPage: url,
    author: { '@type': 'Organization', name: 'PrivacyPage', url: 'https://privacypage.io' },
    publisher: { '@type': 'Organization', name: 'PrivacyPage', url: 'https://privacypage.io' },
    datePublished: guide.publishedOn,
    dateModified: guide.updatedOn,
  }
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://privacypage.io' },
      { '@type': 'ListItem', position: 2, name: 'Platforms', item: 'https://privacypage.io/for' },
      { '@type': 'ListItem', position: 3, name: 'Apps with payments', item: url },
    ],
  }
  const faqNumber = guide.sections.length + 1

  return (
    <ClauseShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <main className="mx-auto max-w-[1040px] px-6 md:px-8">
        <nav aria-label="Breadcrumb" className="pt-8 font-[family-name:var(--f-ui)] text-[14px] text-[#16181D]/60">
          <ol className="flex flex-wrap gap-2">
            <li><Link href="/" className="hover:text-[#16181D]">Home</Link></li>
            <li aria-hidden>/</li>
            <li><Link href="/for" className="hover:text-[#16181D]">Platforms</Link></li>
            <li aria-hidden>/</li>
            <li aria-current="page">Apps with payments</li>
          </ol>
        </nav>

        <div className="pt-8 md:pt-16 pb-16 grid md:grid-cols-[1fr_320px] gap-16 items-start">
          <div>
            <p className="font-[family-name:var(--f-mono)] text-[14px] text-[#0F5C63] mb-6">{guide.eyebrow}</p>
            <h1 className="font-[family-name:var(--f-display)] text-[40px] md:text-[56px] leading-[1.1] tracking-[-0.02em] mb-8">{page.h1}</h1>
            <p className="font-[family-name:var(--f-doc)] text-[20px] leading-[1.6] text-[#16181D]/85 max-w-[640px]">{page.answer}</p>
            <p className="mt-4 font-[family-name:var(--f-doc)] text-[16px] leading-[1.6] text-[#16181D]/80 max-w-[640px]">
              {guide.officialLinks.before}
              <a href={guide.officialLinks.links[0].href} target="_blank" rel="noopener noreferrer" className={linkClass}>{guide.officialLinks.links[0].label}</a>
              {guide.officialLinks.between}
              <a href={guide.officialLinks.links[1].href} target="_blank" rel="noopener noreferrer" className={linkClass}>{guide.officialLinks.links[1].label}</a>
              {guide.officialLinks.after}
            </p>
            <p className="mt-4 font-[family-name:var(--f-mono)] text-[12px] leading-[1.5] text-[#16181D]/60">
              Last updated <time dateTime={guide.updatedOn}>{formatDate(guide.updatedOn)}</time> · Sources checked <time dateTime={guide.sourcesCheckedOn}>{formatDate(guide.sourcesCheckedOn)}</time>
            </p>
          </div>
          <FlatSidebarCard>
            <p className="relative text-[12px] uppercase tracking-[0.08em] text-[#16181D]/60 mb-2">Template</p>
            <p className="relative text-[16px] leading-[1.5] mb-6">{guide.sidebar}</p>
            <Link href="/#generate" className="relative flex items-center justify-center h-12 rounded-[8px] bg-[#0F5C63] text-white text-[16px] font-medium hover:bg-[#0B4A50]">Preview your policy free</Link>
            <p className="relative mt-4 text-[12px] leading-[1.5] text-[#16181D]/60">Not legal advice. Store rules change; check the linked sources before you submit.</p>
          </FlatSidebarCard>
        </div>

        {guide.sections.map((s, i) => {
          const n = String(i + 1)
          return (
            <section key={s.title} className="grid md:grid-cols-[72px_1fr] gap-x-8 gap-y-2 md:gap-y-8 py-16 border-t border-[#16181D]/10" aria-labelledby={`c-${n}`}>
              <div className="font-[family-name:var(--f-mono)] text-[14px] leading-8 text-[#0F5C63]">§ {n}</div>
              <div className="min-w-0">
                <h2 id={`c-${n}`} className="font-[family-name:var(--f-display)] text-[24px] md:text-[32px] leading-[1.25] tracking-[-0.01em] mb-8">{s.title}</h2>
                <div className="font-[family-name:var(--f-doc)] text-[18px] leading-[1.6] text-[#16181D]/90 space-y-6">
                  {s.blocks.map((b, j) => <Block key={j} block={b} n={i + 1} />)}
                  {s.sources && s.sources.length > 0 && <Sources links={s.sources.map((href) => ({ href, label: new URL(href).hostname.replace(/^www\./, '') }))} />}
                </div>
              </div>
            </section>
          )
        })}

        <section className="grid md:grid-cols-[72px_1fr] gap-x-8 gap-y-2 md:gap-y-8 py-16 border-t border-[#16181D]/10" aria-labelledby="c-faq">
          <div className="font-[family-name:var(--f-mono)] text-[14px] leading-8 text-[#0F5C63]">§ {faqNumber}</div>
          <div className="min-w-0">
            <h2 id="c-faq" className="font-[family-name:var(--f-display)] text-[24px] md:text-[32px] leading-[1.25] tracking-[-0.01em] mb-8">Frequently asked questions</h2>
            <dl className="space-y-8 font-[family-name:var(--f-doc)] text-[18px] leading-[1.6] text-[#16181D]/90">
              {page.faqs.map((f) => (
                <div key={f.q}><dt className="font-[family-name:var(--f-display)] text-[20px] mb-2">{f.q}</dt><dd>{f.a}</dd></div>
              ))}
            </dl>
            <p className="mt-8 font-[family-name:var(--f-ui)] text-[14px] leading-[1.5] text-[#16181D]/60">Not legal advice. This guide is a plain-English summary for developers, not a substitute for advice from a qualified lawyer.</p>
          </div>
        </section>

        {page.related.length > 0 && (
          <nav className="py-16 border-t border-[#16181D]/10" aria-label="Related">
            <p className="text-[12px] uppercase tracking-[0.08em] text-[#16181D]/60 mb-4">Related</p>
            <ul className="grid sm:grid-cols-2 gap-4">
              {page.related.map((r, i) => (
                <li key={r.href} className={page.related.length % 2 === 1 && i === page.related.length - 1 ? 'sm:col-span-2' : undefined}><Link href={r.href} className="flex items-center min-h-12 px-4 rounded-[8px] border border-[#16181D]/10 bg-white hover:border-[#0F5C63]/40">{r.label}</Link></li>
              ))}
            </ul>
          </nav>
        )}
      </main>
    </ClauseShell>
  )
}
