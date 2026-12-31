import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Fraunces, Newsreader, Geist, Geist_Mono } from "next/font/google";
import { BLOG_FEED_TITLE, BLOG_FEED_URL } from "@/lib/feed";

const fDisplay = Fraunces({ subsets: ["latin"], variable: "--f-display", display: "swap" });
const fDoc = Newsreader({ subsets: ["latin"], variable: "--f-doc", display: "swap" });
const fUi = Geist({ subsets: ["latin"], variable: "--f-ui", display: "swap" });
const fMono = Geist_Mono({ subsets: ["latin"], variable: "--f-mono", display: "swap" });
import { PRICING } from "@/lib/currency";

export const metadata: Metadata = {
  title: "PrivacyPage — Privacy Policy Generator for Apps | Free Preview, No Signup",
  description:
    "Generate privacy policies, terms of service, and legal docs for your app in 60 seconds. Free preview, no signup. Helps you draft privacy policies for GDPR, CCPA and App Store requirements. One-time payment, not subscription.",
  keywords: [
    "privacy policy generator",
    "free privacy policy generator",
    "privacy policy generator no signup",
    "terms of service generator",
    "eula generator",
    "cookie policy generator",
    "disclaimer generator",
    "legal documents for apps",
    "app privacy policy",
    "ios privacy policy generator",
    "android privacy policy",
    "gdpr compliance tool",
    "ccpa compliance",
    "app store privacy policy",
    "play store legal requirements",
    "termly alternative",
    "iubenda alternative",
    "freeprivacypolicy alternative",
  ],
  icons: { icon: "/icon.svg" },
  metadataBase: new URL("https://privacypage.io"),
  alternates: {
    canonical: "https://privacypage.io",
    // Next replaces `alternates` when a child segment exports it, so this
    // feed link does not override per-page canonicals. Blog routes set
    // `types` again beside their own canonical.
    types: {
      "application/rss+xml": [{ url: BLOG_FEED_URL, title: BLOG_FEED_TITLE }],
    },
  },
    openGraph: {
    title: "PrivacyPage — Privacy Policy Generator for Apps (Free Preview, No Signup)",
    description:
      "Generate privacy policies and legal docs for your app in 60 seconds. Free preview. One-time payment, not subscription. Helps you draft privacy policies for GDPR and CCPA.",
    url: "https://privacypage.io",
    siteName: "PrivacyPage",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PrivacyPage — Privacy Policy Generator (Free Preview, No Signup)",
    description:
      "Generate privacy policies, ToS, EULA, and more in 60 seconds. One-time payment, not subscription.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F7F5" },
    { media: "(prefers-color-scheme: dark)", color: "#F7F7F5" },
  ],
  colorScheme: "light",
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "PrivacyPage",
  "url": "https://privacypage.io",
  "logo": "https://privacypage.io/icon.svg",
  "description": "Generate privacy policies and legal documents for apps. Free preview, one-time payment.",
  "founder": {
    "@type": "Person",
    "name": "Rushiraj Jadeja",
    "url": "https://rushiraj.me"
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "email": "rushirajjadeja@gmail.com",
    "contactType": "customer support"
  }
};

const softwareSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "PrivacyPage",
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Web",
  "url": "https://privacypage.io",
  "description": "Generate privacy policies, terms of service, EULAs, and more in 60 seconds. Helps you draft privacy policies for GDPR and CCPA. Free preview, one-time payment.",
  "offers": [
    {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
      "description": "Free preview - see how it works",
      "availability": "https://schema.org/InStock"
    },
    ...(["USD", "INR"] as const).flatMap((c) => [
      {
        "@type": "Offer",
        "price": String(PRICING[c].single),
        "priceCurrency": c,
        "description": "Pro - Single Document (one-time payment)" + (c === "INR" ? " - India" : ""),
        "availability": "https://schema.org/InStock"
      },
      {
        "@type": "Offer",
        "price": String(PRICING[c].bundle),
        "priceCurrency": c,
        "description": "Bundle - All 5 Documents (one-time payment)" + (c === "INR" ? " - India" : ""),
        "availability": "https://schema.org/InStock"
      }
    ])
  ],
  "featureList": ["Privacy Policy Generator", "Terms of Service Generator", "EULA Generator", "Cookie Policy Generator", "Disclaimer Generator", "GDPR Privacy Policy Drafting", "CCPA Privacy Policy Drafting"]
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fDisplay.variable} ${fDoc.variable} ${fUi.variable} ${fMono.variable}`}>
      <head>
        {/* Organization and SoftwareApplication schema: plain <script> so
            the JSON-LD is in the initial HTML for crawlers. Do not use
            next/script here — it can omit these from the first response. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
        />

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-DLKEQ0N44H"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-DLKEQ0N44H');
          `}
        </Script>
      </head>
      <body className="antialiased bg-paper text-ink">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
