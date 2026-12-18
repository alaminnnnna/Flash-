import type { Metadata } from 'next';
import { HomeShowcase } from '@/components/HomeShowcase';
import { ThemeAndHydrationSync } from '@/components/ThemeProvider';
import { buildHomeJsonLd, SEO_KEYWORDS } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Flash — Calm RSVP Speed Reader & Focus Studio',
  description:
    'Read faster with zero eye movement. Flash is a free, offline RSVP Speed Reader by Al A Min (Alaminnna) with ORP alignment, Bangla support, PDF/EPUB import, and Focus Sound Studio.',
  keywords: [
    ...SEO_KEYWORDS,
    'Flash RSVP Speed Reader',
    'Al A Min developer',
    'Alaminnna Dhaka Bangladesh',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Flash — Calm RSVP Speed Reader & Focus Studio',
    description:
      'Calm speed reading at a single fixed focal point. Fixed-axis ORP alignment, Bangla grapheme precision, PDF & EPUB support, and offline Focus Sound Studio.',
    url: '/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Flash — Calm RSVP Speed Reader & Focus Studio',
    description:
      'Calm speed reading at a single fixed focal point. Fixed-axis ORP alignment, Bangla support, and Focus Sound Studio by Al A Min.',
  },
};

export default function HomePage() {
  const jsonLd = buildHomeJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ThemeAndHydrationSync />
      <HomeShowcase />
    </>
  );
}
