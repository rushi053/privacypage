import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPlatformPage } from '@/lib/platforms'
import { DiscordBotPageView } from '@/components/DiscordBotPageView'
import { rootOgImages } from '@/lib/og-image'
import { generateMetadata as generateBuilderMetadata } from '../[builder]/page'

const params = () => ({ params: Promise.resolve({ builder: 'discord-bot' }) })

export async function generateMetadata(): Promise<Metadata> {
  const page = getPlatformPage('discord-bot')
  if (!page) notFound()
  return {
    ...(await generateBuilderMetadata(params())),
    twitter: {
      card: 'summary_large_image',
      title: page.metaTitle,
      description: page.metaDescription,
      images: rootOgImages,
    },
  }
}

export default function DiscordBotPage() {
  const page = getPlatformPage('discord-bot')
  if (!page) notFound()
  return <DiscordBotPageView page={page} />
}
