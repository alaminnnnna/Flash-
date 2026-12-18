import type { Metadata } from 'next';
import { ReaderShell } from '@/components/ReaderShell';
import { ThemeAndHydrationSync } from '@/components/ThemeProvider';
import { buildReaderJsonLd, SEO_KEYWORDS } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Speed Reader Workspace',
  description:
    'Open the Flash RSVP Speed Reader workspace to paste text or upload TXT, PDF, and EPUB books with fixed-axis ORP alignment, Bangla support, and Focus Sound Studio.',
  keywords: SEO_KEYWORDS,
  alternates: {
    canonical: '/reader',
  },
  openGraph: {
    title: 'Speed Reader Workspace · Flash RSVP Speed Reader',
    description:
      'Paste text or drop PDF, EPUB, and TXT files to read at 100–1200 WPM with zero eye strain and built-in Focus Sound Studio.',
    url: '/reader',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Speed Reader Workspace · Flash RSVP Speed Reader',
    description:
      'Paste text or drop PDF, EPUB, and TXT files to read at 100–1200 WPM with fixed-axis ORP alignment.',
  },
};

export default function ReaderPage() {
  const jsonLd = buildReaderJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ThemeAndHydrationSync />
      <ReaderShell />
    </>
  );
}
