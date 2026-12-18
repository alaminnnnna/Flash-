import type { Metadata, Viewport } from 'next';
import {
  Atkinson_Hyperlegible,
  DM_Sans,
  Hind_Siliguri,
  Inter,
  JetBrains_Mono,
  Lora,
  Noto_Serif_Bengali,
} from 'next/font/google';
import { DEVELOPER_PROFILE, getSiteUrl, SEO_KEYWORDS } from '@/lib/seo';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', display: 'swap' });
const lora = Lora({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-lora',
  display: 'swap',
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});
const atkinson = Atkinson_Hyperlegible({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-atkinson',
  display: 'swap',
});
const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hind-siliguri',
  display: 'swap',
});
const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-serif-bengali',
  display: 'swap',
});

const FONT_VARS = [
  inter.variable,
  dmSans.variable,
  lora.variable,
  jetbrainsMono.variable,
  atkinson.variable,
  hindSiliguri.variable,
  notoSerifBengali.variable,
].join(' ');

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Flash — Calm RSVP Speed Reader & Focus Studio',
    template: '%s · Flash RSVP Speed Reader',
  },
  description:
    'Read faster with zero eye movement. Flash is a free, offline RSVP speed reader with ORP fixation, Bangla support, PDF/EPUB import, and Focus Sound Studio.',
  keywords: SEO_KEYWORDS,
  applicationName: 'Flash RSVP Speed Reader',
  category: 'productivity',
  authors: [{ name: `${DEVELOPER_PROFILE.name} (${DEVELOPER_PROFILE.brand})`, url: DEVELOPER_PROFILE.website }],
  creator: DEVELOPER_PROFILE.name,
  publisher: DEVELOPER_PROFILE.brand,
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Flash',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'Flash — Calm RSVP Speed Reader & Focus Studio',
    description:
      'Read faster with zero eye movement. Fixed-axis ORP highlighting, Bangla conjunct support, PDF/EPUB import, smart pacing, and Focus Sound Studio.',
    url: '/',
    siteName: 'Flash RSVP Speed Reader',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Flash — Calm RSVP Speed Reader & Focus Studio',
    description:
      'Read faster with zero eye movement. Fixed-axis ORP highlighting, Bangla support, smart pacing, and Focus Sound Studio.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafaf9' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0e10' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={FONT_VARS} suppressHydrationWarning>
      <body className="antialiased min-h-dvh selection:bg-[var(--accent)] selection:text-white" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
