import Link from 'next/link'
import { ClauseShell } from '@/components/ClauseShell'
import { Placeholders, FlatSidebarCard } from '@/components/GuideVisuals'
import { cloneElement, isValidElement, type ReactNode } from 'react'
import type { PlatformPage } from '@/lib/platforms'

// Discord bot guide (/for/discord-bot). Page-specific layout that reuses the
// Clause shell and the section styling of PlatformPageView. Only this page uses it.
// Palette (Clause): paper #F7F7F5, ink #16181D, seal teal #0F5C63. 8pt grid only.

const SRC = {
  terms: 'https://support-dev.discord.com/hc/en-us/articles/8562894815383-Discord-Developer-Terms-of-Service',
  policy: 'https://support-dev.discord.com/hc/en-us/articles/8563934450327-Discord-Developer-Policy',
  gateway: 'https://docs.discord.com/developers/events/gateway',
  oauth2: 'https://docs.discord.com/developers/topics/oauth2',
  message: 'https://docs.discord.com/developers/resources/message',
  intents: 'https://support-dev.discord.com/hc/en-us/articles/6207308062871-What-are-Privileged-Intents',
  intentChanges: 'https://support-dev.discord.com/hc/en-us/articles/40281523410967-Changes-to-Privileged-Intent-Access-for-Discord-Apps',
  blog: 'https://discord.com/blog/updated-requirements-to-how-apps-access-data-in-servers',
  alternatives: 'https://docs.discord.com/developers/gateway/you-might-not-need-a-privileged-intent',
  verification: 'https://support-dev.discord.com/hc/en-us/articles/23926564536471-How-Do-I-Get-My-App-Verified',
  discovery: 'https://support-dev.discord.com/hc/en-us/articles/9489299950487-App-Discovery-Content-Requirements-Policy',
}

const SOURCES: { href: string; label: string }[] = [
  { href: SRC.terms, label: 'Discord Developer Terms of Service, Section 5 (User Privacy and Security)' },
  { href: SRC.policy, label: 'Discord Developer Policy, "Handle Data with Care" (items 15 to 21)' },
  { href: SRC.gateway, label: 'Discord developer docs: Gateway, privileged intents and the Message Content intent' },
  { href: SRC.oauth2, label: 'Discord developer docs: OAuth2 scopes' },
  { href: SRC.message, label: 'Discord developer docs: Message resource' },
  { href: SRC.alternatives, label: 'Discord developer docs: You Might Not Need a Privileged Intent' },
  { href: SRC.intents, label: 'Discord Developer Help Center: What are Privileged Intents?' },
  { href: SRC.intentChanges, label: 'Discord Developer Help Center: Changes to Privileged Intent Access for Discord Apps (June 2026)' },
  { href: SRC.blog, label: 'Discord blog: Updated Requirements to How Apps Access Data in Servers (10 June 2026)' },
  { href: SRC.verification, label: 'Discord Developer Help Center: How Do I Get My App Verified?' },
  { href: SRC.discovery, label: 'Discord Developer Help Center: App Discovery Content Requirements Policy' },
]

type Row = { access: string; data: string; write: string; href: string }

const DATA_ROWS: Row[] = [
  {
    access: 'OAuth2 scope: identify',
    data: 'The user object from /users/@me, without the email address.',
    write: 'Basic profile details, such as username and user ID, and why.',
    href: SRC.oauth2,
  },
  {
    access: 'OAuth2 scope: email',
    data: 'The user’s email address, also from /users/@me.',
    write: 'Email addresses, what you use them for, and how long you keep them.',
    href: SRC.oauth2,
  },
  {
    access: 'OAuth2 scope: guilds',
    data: 'Basic information about the user’s servers, from /users/@me/guilds.',
    write: 'The list of the user’s servers, and why your bot needs it.',
    href: SRC.oauth2,
  },
  {
    access: 'Privileged intent: MESSAGE_CONTENT',
    data: 'Message content fields such as content, embeds, attachments, components and poll. Without it, those fields are empty, with a few exceptions.',
    write: 'That your bot reads message content, which messages, what it does with them, and whether it stores them.',
    href: SRC.gateway,
  },
  {
    access: 'Privileged intent: GUILD_MEMBERS',
    data: 'Server member events, such as members joining, updating their profile or leaving, and the ability to request member lists.',
    write: 'Member data, which events you use, and whether you store it.',
    href: SRC.intents,
  },
  {
    access: 'Privileged intent: GUILD_PRESENCES',
    data: 'Presence update events: when users come online, go offline, or update their status or activity.',
    write: 'Presence or status data, and what your bot does with it.',
    href: SRC.intents,
  },
  {
    access: 'IDs, logs and hosting (depends on your bot)',
    data: 'Not a Discord permission. Many bots keep user, server or channel IDs for settings, write logs, or run on a hosting provider.',
    write: 'Only what your bot stores: which IDs, what goes into logs, how long they’re kept, and which hosting or database provider holds them.',
    href: SRC.terms,
  },
]

const DATA_COLUMNS = ['Access type', 'Data available', 'What to write in your policy', 'Source'] as const

const linkCls = 'text-[#0F5C63] underline underline-offset-4 decoration-[#0F5C63]/40 hover:decoration-[#0F5C63]'

function ExternalIcon({ inline = false }: { inline?: boolean }) {
  return (
    <svg aria-hidden width="16" height="16" className={inline ? 'inline-block align-baseline ml-2' : undefined} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  )
}

function Source({ href, inline = false }: { href: string; inline?: boolean }) {
  const host = new URL(href).hostname.replace(/^www\./, '')
  if (inline) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={'inline whitespace-nowrap font-[family-name:var(--f-ui)] text-[14px] ' + linkCls}>
         Source: {host}<ExternalIcon inline />
      </a>
    )
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={'inline-flex items-center gap-2 font-[family-name:var(--f-ui)] text-[14px] ' + linkCls}>
      Source: {host} <ExternalIcon />
    </a>
  )
}

function Sources({ hrefs, dedupeByHost = true }: { hrefs: string[]; dedupeByHost?: boolean }) {
  // One link per host, so several docs on the same site do not repeat the same label.
  const seen = new Set<string>()
  const unique = hrefs.filter((h) => {
    const host = new URL(h).hostname
    if (dedupeByHost && seen.has(host)) return false
    seen.add(host)
    return true
  })
  return (
    <p className="flex flex-wrap gap-x-6 gap-y-2">
      {unique.map((h) => <Source key={h} href={h} />)}
    </p>
  )
}

function Clause({ n, id, title, children }: { n: string; id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="grid md:grid-cols-[72px_1fr] gap-x-8 gap-y-2 md:gap-y-8 py-16 border-t border-[#16181D]/10 scroll-mt-8" aria-labelledby={'c-' + n}>
      <div className="font-[family-name:var(--f-mono)] text-[14px] leading-8 text-[#0F5C63]">§ {n}</div>
      <div className="min-w-0">
        <h2 id={'c-' + n} className="font-[family-name:var(--f-display)] text-[24px] md:text-[32px] leading-[1.25] tracking-[-0.01em] mb-8">{title}</h2>
        <div className="font-[family-name:var(--f-doc)] text-[18px] leading-[1.6] text-[#16181D]/90 space-y-6">{children}</div>
      </div>
    </section>
  )
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="font-[family-name:var(--f-display)] text-[20px] md:text-[24px] leading-[1.3] pt-2">{children}</h3>
}

function Bullets({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc pl-6 space-y-2">
      {items.map((it, i) => <li key={i}>{it}</li>)}
    </ul>
  )
}

function highlightPlaceholders(node: ReactNode): ReactNode {
  if (isValidElement<{ items: ReactNode[] }>(node) && node.type === Bullets) {
    return cloneElement(node, { items: node.props.items.map(highlightPlaceholders) })
  }
  if (typeof node === 'string') return node.includes('[') ? <Placeholders text={node} /> : node
  if (Array.isArray(node)) return node.map((n) => highlightPlaceholders(n))
  if (isValidElement<{ children?: ReactNode }>(node)) {
    const children = node.props.children
    if (children === undefined) return node
    const next = Array.isArray(children) ? children.map(highlightPlaceholders) : highlightPlaceholders(children)
    return cloneElement(node, undefined, next as ReactNode)
  }
  return node
}

function Example({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure className="relative rounded-[8px] border border-[#16181D]/10 bg-white p-6 md:p-8">
      <figcaption className="font-[family-name:var(--f-mono)] text-[12px] text-[#0F5C63] mb-4">{label}</figcaption>
      <div className="space-y-4 text-[16px] md:text-[18px]">{highlightPlaceholders(children)}</div>
      <p className="mt-6 font-[family-name:var(--f-ui)] text-[12px] text-[#16181D]/60">Illustrative wording with placeholders. Replace every [PLACEHOLDER] and delete anything that does not apply to your bot. Your generated policy is written from your own answers.</p>
    </figure>
  )
}

function ExampleH({ children }: { children: React.ReactNode }) {
  return <p className="font-[family-name:var(--f-display)] font-medium pt-2">{children}</p>
}

function Cta({ heading }: { heading: string }) {
  return (
    <div className="rounded-[8px] border border-[#16181D]/10 bg-white p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-6 md:justify-between">
      <div>
        <p className="font-[family-name:var(--f-display)] text-[20px] leading-[1.3] mb-2">{heading}</p>
        <p className="font-[family-name:var(--f-ui)] text-[14px] leading-[1.5] text-[#16181D]/70">Free preview, no signup. PrivacyPage writes a general app policy from your answers. Not legal advice.</p>
      </div>
      <Link href="/#generate" className="inline-flex items-center justify-center h-12 px-6 rounded-[8px] bg-[#0F5C63] text-white text-[16px] font-medium hover:bg-[#0B4A50] shrink-0">Preview your policy free</Link>
    </div>
  )
}

export function DiscordBotPageView({ page }: { page: PlatformPage }) {
  const url = 'https://privacypage.io/for/discord-bot'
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
    author: { '@type': 'Person', name: 'Rushiraj Jadeja', url: 'https://rushiraj.me' },
    publisher: { '@type': 'Organization', name: 'PrivacyPage', url: 'https://privacypage.io', logo: { '@type': 'ImageObject', url: 'https://privacypage.io/icon.svg' } },
    dateModified: page.storeRule.verifiedOn,
  }
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://privacypage.io/' },
      { '@type': 'ListItem', position: 2, name: 'Platforms', item: 'https://privacypage.io/for' },
      { '@type': 'ListItem', position: 3, name: 'Discord bots', item: url },
    ],
  }

  return (
    <ClauseShell>
      {[faqSchema, articleSchema, breadcrumbSchema].map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}

      <main className="mx-auto max-w-[1040px] px-6 md:px-8">
        <div className="pt-16 md:pt-24 pb-16 grid md:grid-cols-[1fr_320px] gap-16 items-start">
          <div>
            <p className="font-[family-name:var(--f-mono)] text-[14px] text-[#0F5C63] mb-6">{page.storeRule.store} · Platform guide</p>
            <h1 className="font-[family-name:var(--f-display)] text-[40px] md:text-[56px] leading-[1.1] tracking-[-0.02em] mb-8">{page.h1}</h1>
            <p className="font-[family-name:var(--f-doc)] text-[20px] leading-[1.6] text-[#16181D]/85 max-w-[640px]">{page.answer}</p>
            <p className="mt-6 font-[family-name:var(--f-ui)] text-[14px] text-[#16181D]/60">Last updated 31 December 2026.{' '}Sources checked against Discord’s developer docs and policies.</p>
            <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-[family-name:var(--f-ui)] text-[14px]">
              <a href="#requirements" className={linkCls}>Requirements</a>
              <a href="#examples" className={linkCls}>Examples</a>
              <a href="#developer-portal" className={linkCls}>Developer Portal steps</a>
            </nav>
          </div>
          <FlatSidebarCard>
            <p className="relative text-[12px] uppercase tracking-[0.08em] text-[#16181D]/60 mb-2">Generator</p>
            <p className="relative text-[16px] leading-[1.5] mb-6">
              PrivacyPage uses its <strong>general app policy</strong> for Discord bots. There is no separate Discord bot version, and its questions offer fixed choices, so you can't enter Discord scopes or intents there. Use the examples on this page to add those details to your policy.
            </p>
            <Link href="/#generate" className="relative flex items-center justify-center h-12 rounded-[8px] bg-[#0F5C63] text-white text-[16px] font-medium hover:bg-[#0B4A50]">Preview your policy free</Link>
            <p className="relative mt-4 text-[12px] leading-[1.5] text-[#16181D]/60">Not legal advice. Discord’s rules change; check the linked sources before you publish.</p>
          </FlatSidebarCard>
        </div>

        <Clause n="1" id="requirements" title="Does Discord require a privacy policy for bots?">
          <p>Yes. Discord’s Developer Terms of Service require every Application, bots included, to provide and follow a privacy policy. Discord’s own privacy policy covers Discord’s services, not your bot, so your bot needs its own.</p>
          <p className="text-[14px] font-[family-name:var(--f-ui)] text-[#16181D]/60">{page.storeRule.title}</p>
          <blockquote className="border-l-2 border-[#0F5C63] pl-6 italic">“{page.storeRule.quote}”</blockquote>
          <Sources hrefs={[SRC.terms]} />
          <p>The same section says “use” includes how you access, collect, store, retain, transmit and otherwise process data. You must keep a publicly available, up-to-date link to the policy in the Developer Portal and make it easily accessible to users from your bot.</p>
          <p>The Developer Terms also limit sharing: you may share API Data with a third party only with a service provider, where the law requires it, or when a user expressly directs you to. They also require you to delete API Data promptly in several cases, including when a user asks, which the <a href="#retention" className={linkCls}>retention and deletion section</a> covers.</p>
        </Clause>

        <Clause n="2" id="data" title="What data should a Discord bot privacy policy disclose?">
          <p>List the data your bot actually accesses, stores and shares, and why. A bot can receive data through the OAuth2 scopes it requests and the Gateway intents it enables, but receiving data is not the same as storing it, so describe what your bot really does with each kind.</p>
          <div className="sm:overflow-x-auto sm:rounded-[8px] sm:border sm:border-[#16181D]/10 sm:bg-white">
            <table role="table" className="block w-full sm:table sm:min-w-[720px] text-left font-[family-name:var(--f-ui)] text-[14px] leading-[1.5]">
              <thead role="rowgroup" className="hidden sm:table-header-group text-[#16181D]/60">
                <tr role="row">{DATA_COLUMNS.map((c, i) => <th role="columnheader" key={c} className={'p-4 font-medium' + (i === 3 ? ' whitespace-nowrap' : '') + (i === 1 ? ' [overflow-wrap:anywhere]' : '')}>{c}</th>)}</tr>
              </thead>
              <tbody role="rowgroup" className="block space-y-4 sm:table-row-group sm:space-y-0">
                {DATA_ROWS.map((r) => (
                  <tr role="row" key={r.access} className="block rounded-[8px] border border-[#16181D]/10 bg-white sm:table-row sm:rounded-none sm:border-0 sm:border-t align-top">
                    <th role="rowheader" scope="row" className="block p-4 border-b border-[#16181D]/10 sm:border-b-0 sm:table-cell text-[16px] sm:text-[14px] font-medium text-left">{r.access}</th>
                    <td role="cell" className={'block p-4 sm:table-cell sm:w-[20%] sm:[overflow-wrap:anywhere]'}><div className="mb-2 font-medium text-[#16181D]/60 sm:hidden">{DATA_COLUMNS[1]}</div>{r.data}</td>
                    <td role="cell" className="block p-4 sm:table-cell"><div className="mb-2 font-medium text-[#16181D]/60 sm:hidden">{DATA_COLUMNS[2]}</div>{r.write}</td>
                    <td role="cell" className={'block p-4 sm:table-cell sm:w-[1%] sm:whitespace-nowrap'}><div className="mb-2 font-medium text-[#16181D]/60 sm:hidden">{DATA_COLUMNS[3]}</div><Source href={r.href} inline /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>Only include the rows that apply to your bot. If your bot never asks for the email scope, or never enables a privileged intent, leave that data out.</p>
        </Clause>

        <Clause n="3" id="message-content" title="What can Discord bots do with message content?">
          <p>Bots may use message content and other API Data only as needed for their stated functionality. If your bot reads message content, say so in your policy. Discord’s Developer Policy says developers must not disclose API Data to data brokers, advertising networks or other monetization-related services, must not sell, license or otherwise commercialize API Data, and must not use message content obtained through the APIs to train machine learning or AI models, including large language models, unless Discord gives express permission.</p>
          <Sources hrefs={[SRC.policy]} />

          <H3>What bots receive without the Message Content intent</H3>
          <p>Without the Message Content intent, apps receive empty values in the <a href={SRC.message} target="_blank" rel="noopener noreferrer" className={linkCls}>content, embeds, attachments and components fields</a>, and the poll field is left out. Discord’s docs list exceptions where a bot still gets message content:</p>
          <Bullets items={[
            'Messages your bot sends.',
            'Direct messages sent to your bot.',
            'Messages that @mention your bot.',
            'The message a message context menu command is used on.',
            'Replies to your bot’s messages, when the reply uses Discord’s reply feature on a regular bot message and the user has “ping on reply” enabled. This does not apply to replies to slash command responses.',
          ]} />
          <p>Discord also points to slash commands, message components and modals as ways to collect input without the intent. If your bot only sees messages through these routes, describe that narrower access instead.</p>
          <Sources hrefs={[SRC.gateway, SRC.alternatives]} dedupeByHost={false} />

          <H3>When Discord reviews privileged intents</H3>
          <p>Discord has three privileged intents: GUILD_PRESENCES, GUILD_MEMBERS and MESSAGE_CONTENT. You enable the ones your bot needs on the Bot page of your app in the Developer Portal, and <a href={SRC.alternatives} target="_blank" rel="noopener noreferrer" className={linkCls}>only if your use case requires them</a>.</p>
          <p>Since 10 June 2026, review for continued access to privileged intents is based on users, not servers. Apps with fewer than 10,000 users can turn privileged intents on in the Developer Portal. Once an app reaches 10,000 users, counted as the unique users who can access it across all the servers it is installed in, it needs to apply for review, and apps granted access through review are asked to reapply every year. Discord says app verification and privileged intent review are now separate processes.</p>
          <p>App verification is a different step. <a href={SRC.verification} target="_blank" rel="noopener noreferrer" className={linkCls}>Discord’s help center</a> says verification is required for an app to scale past 100 servers.</p>
          <Sources hrefs={[SRC.gateway, SRC.intentChanges, SRC.blog, SRC.verification]} />
        </Clause>

        <Clause n="4" id="third-parties" title="How to disclose AI providers and other third parties">
          <p>Name the outside services that receive Discord data from your bot, such as your hosting provider, database and any AI service, and say what goes to each and why. The Developer Terms require your policy to describe how you share data with third parties, and they allow sharing with a service provider you use to develop or operate your bot.</p>
          <p>If your bot sends a user’s message to an AI provider to generate a reply, name the provider, say what you send, and say what the provider may do with it under its own terms. Sending a message to an AI service to answer a user is different from using message content to train an AI model, which the Developer Policy restricts unless Discord gives express permission. Check your provider’s terms for how it handles and keeps the data you send.</p>
          <Sources hrefs={[SRC.terms, SRC.policy]} />
        </Clause>

        <Clause n="5" id="retention" title="Retention and deletion requests">
          <p>Say how long you keep each kind of data, how users can ask you to delete it, and what happens when your bot is removed from a server. The Developer Terms require you to give users an easily accessible way to ask for their API Data to be modified and deleted.</p>
          <p>Under the Developer Terms, unless the law requires you to keep API Data, you must promptly delete it when keeping it is no longer necessary for your bot’s stated functionality, when you stop operating the bot, when Discord asks you to delete it, when the user asks you to delete it, or when the law requires it. Discord does not set a fixed number of days, so write retention periods that match what your bot actually does, and do not copy a period from another bot’s policy.</p>
          <Bullets items={[
            'Retention: a period or rule for each data type, such as settings, logs and stored messages.',
            'Deletion: how a user asks, for example a command or an email address, and what you delete.',
            'Backup contact: a second way to reach you if the main method does not work.',
            'Removal: what you delete when a server removes your bot, if you store data for that server.',
          ]} />
          <Sources hrefs={[SRC.terms]} />
        </Clause>

        <Clause n="6" id="examples" title="Discord bot privacy policy examples">
          <p>Here is a full example policy with placeholders, followed by two shorter variations. All three are illustrative. Keep only the parts that match your bot, and fill in every placeholder with what your bot really does.</p>

          <H3>Full example policy</H3>
          <Example label="§ 6.1 · Example Discord bot privacy policy">
            <ExampleH>Privacy Policy for [BOT NAME]</ExampleH>
            <p>Last updated: [DATE]</p>
            <p>[BOT NAME] is a Discord bot operated by [OPERATOR NAME]. This policy explains what data the bot collects, how it is used and shared, how long it is kept, and how you can ask for it to be deleted.</p>
            <ExampleH>Data we collect</ExampleH>
            <Bullets items={[
              'Your Discord user ID, and the server and channel IDs where you use the bot, to [PURPOSE, FOR EXAMPLE SAVE SERVER SETTINGS].',
              'Message content in [WHICH CHANNELS OR MESSAGES], to [PURPOSE]. We [STORE / DO NOT STORE] message content after [WHEN].',
              '[OTHER DATA, FOR EXAMPLE SERVER MEMBER EVENTS OR EMAIL ADDRESS, IF YOUR BOT USES IT], to [PURPOSE].',
            ]} />
            <ExampleH>How we use data</ExampleH>
            <p>We use this data only to provide [BOT NAME]’s features, such as [LIST FEATURES]. We do not sell Discord data, and we do not share it with data brokers or advertising networks.</p>
            <ExampleH>Sharing</ExampleH>
            <p>We share data only with service providers that help us run the bot: [HOSTING PROVIDER] for hosting and [DATABASE PROVIDER] for storage. [IF APPLICABLE: We send [WHAT DATA] to [AI PROVIDER] to [PURPOSE].]</p>
            <ExampleH>Retention</ExampleH>
            <p>We keep [DATA TYPE] for [RETENTION PERIOD OR RULE] and [DATA TYPE] for [RETENTION PERIOD OR RULE]. We delete data sooner when it is no longer needed to run the bot.</p>
            <ExampleH>Deletion requests</ExampleH>
            <p>To ask for your data to be deleted or corrected, [HOW TO ASK, FOR EXAMPLE RUN /COMMAND OR EMAIL CONTACT ADDRESS]. If that does not work, contact us at [BACKUP CONTACT]. We will delete your data unless we are required by law to keep it.</p>
            <ExampleH>Removal from a server</ExampleH>
            <p>When [BOT NAME] is removed from a server, we [WHAT HAPPENS TO THAT SERVER’S DATA].</p>
            <ExampleH>Changes to this policy</ExampleH>
            <p>If we change this policy, we will update the date above and [HOW YOU TELL USERS].</p>
            <ExampleH>Contact</ExampleH>
            <p>[OPERATOR NAME], [CONTACT EMAIL].</p>
          </Example>

          <H3>Variation for a slash-command-only bot that stores no messages</H3>
          <Example label="§ 6.2 · Slash-command-only bot">
            <p>[BOT NAME] works through slash commands. It does not use the Message Content intent and does not read or store message content. When you use a command, Discord sends the bot your user ID, the server and channel IDs, and the options you entered, which the bot uses to reply. The bot stores [WHAT IT STORES, FOR EXAMPLE SERVER SETTINGS LINKED TO THE SERVER ID / NOTHING]. To ask for deletion of any data linked to you, [HOW TO ASK, FOR EXAMPLE RUN /COMMAND OR EMAIL CONTACT ADDRESS] or contact [CONTACT EMAIL].</p>
          </Example>

          <H3>Variation for a bot that sends messages to an AI provider</H3>
          <Example label="§ 6.3 · Bot that uses an AI provider">
            <p>When you [HOW THE USER TRIGGERS IT, FOR EXAMPLE MENTION THE BOT OR USE /COMMAND], [BOT NAME] sends [WHAT IS SENT, FOR EXAMPLE THE TEXT OF YOUR MESSAGE] to [AI PROVIDER] to generate a reply. [AI PROVIDER] processes this data under its own terms, which say [HOW THE PROVIDER HANDLES AND KEEPS DATA]. We [STORE / DO NOT STORE] these messages, and we keep them for [RETENTION PERIOD OR RULE] if we do. We do not use message content to train AI models unless Discord gives express permission.</p>
          </Example>

          <Cta heading="Generate a privacy policy for your Discord bot" />
        </Clause>

        <Clause n="7" id="developer-portal" title="Where to add your Discord bot’s privacy policy URL">
          <ol className="space-y-4">
            {page.whereToPaste.map((s, i) => (
              <li key={i} className="grid grid-cols-[40px_1fr]"><span className="font-[family-name:var(--f-mono)] text-[14px] leading-[1.9] text-[#0F5C63]">7.{i + 1}</span><span>{s}</span></li>
            ))}
          </ol>
          <Sources hrefs={[SRC.terms]} />
        </Clause>

        <Clause n="8" id="terms-of-service" title="Discord bot privacy policy vs. terms of service">
          <p>A privacy policy explains what data your bot collects and how you handle it. Terms of service set the rules for using your bot. They are separate documents. Discord’s Developer Terms require a privacy policy for every Application, while <a href={SRC.discovery} target="_blank" rel="noopener noreferrer" className={linkCls}>Discord’s App Discovery requirements</a> ask for both a publicly available privacy policy and terms of service if you want your app to be eligible for discovery. If you need terms, see the <Link href="/blog/free-terms-of-service-generator" className={linkCls}>free terms of service generator</Link>.</p>
          <Sources hrefs={[SRC.terms, SRC.discovery]} />
        </Clause>

        <Clause n="9" id="questions" title="Frequently asked questions">
          <dl className="space-y-8">
            {page.faqs.map((f) => (
              <div key={f.q}><dt className="font-[family-name:var(--f-display)] text-[20px] mb-2">{f.q}</dt><dd>{f.a}</dd></div>
            ))}
          </dl>
        </Clause>

        {page.related.length > 0 && (
          <nav className="py-16 border-t border-[#16181D]/10" aria-label="Related">
            <p className="text-[12px] uppercase tracking-[0.08em] text-[#16181D]/60 mb-4">Related</p>
            <ul className="grid sm:grid-cols-2 gap-4">
              {page.related.map((r) => (
                <li key={r.href}><Link href={r.href} className="flex items-center min-h-12 px-4 rounded-[8px] border border-[#16181D]/10 bg-white hover:border-[#0F5C63]/40">{r.label}</Link></li>
              ))}
            </ul>
          </nav>
        )}

        <section className="py-16 border-t border-[#16181D]/10" aria-labelledby="sources">
          <h2 id="sources" className="font-[family-name:var(--f-display)] text-[24px] leading-[1.3] mb-6">Sources</h2>
          <p className="font-[family-name:var(--f-ui)] text-[14px] text-[#16181D]/60 mb-6">Discord sources checked on {page.storeRule.verifiedOn}. Not legal advice.</p>
          <ul className="space-y-3 font-[family-name:var(--f-ui)] text-[14px] leading-[1.5]">
            {SOURCES.map((s) => (
              <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" className={linkCls}>{s.label}</a></li>
            ))}
          </ul>
        </section>
      </main>
    </ClauseShell>
  )
}
