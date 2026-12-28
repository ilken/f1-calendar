import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import './globals.css';
import { Lato } from 'next/font/google';
import { DetectTimezone } from '@/components/DetectTimezone';
import { SiteNav } from '@/components/SiteNav';
import { BASE_PATH, siteConfig } from '@/config/site.config';
import { SEASON } from '@/data/calendar.data';
import { DATA_AS_OF } from '@/data/stats';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const lato = Lato({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  authors: [{ name: 'i14u' }],
  creator: 'i14u',
  publisher: 'i14u',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    siteName: siteConfig.name,
    images: [{ url: `${BASE_PATH}/og-image.jpg`, width: 1200, height: 630, alt: siteConfig.name }],
  },
  twitter: { card: 'summary_large_image', images: [`${BASE_PATH}/og-image.jpg`] },
  manifest: `${BASE_PATH}/site.webmanifest`,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: siteConfig.name,
  },
  applicationName: siteConfig.name,
  formatDetection: {
    telephone: false,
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
  icons: {
    icon: [
      { url: `${BASE_PATH}/icons/favicon.ico`, sizes: 'any' },
      { url: `${BASE_PATH}/icons/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { url: `${BASE_PATH}/icons/icon-512.png`, sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: `${BASE_PATH}/icons/apple-touch-icon.png`, sizes: '180x180', type: 'image/png' },
    ],
    shortcut: [{ url: `${BASE_PATH}/icons/favicon.ico` }],
  },
};

export const viewport: Viewport = { themeColor: siteConfig.themeColor };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${lato.className} antialiased`}
    >
      <body>
        <MantineProvider>
          <DetectTimezone />
          <div className="parallax-container" aria-hidden="true">
            <div className="parallax-image" />
          </div>
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <div className="content-overlay flex flex-col">
            <SiteNav />
            <main id="main-content" className="mx-auto w-full max-w-7xl flex-grow p-4 pt-8 lg:p-8">
              {children}
            </main>
            <footer className="space-y-2 border-t border-gray-800 p-8 text-center text-sm text-gray-400">
              <p>
                Statistics and track maps from{' '}
                <a href="https://github.com/f1db/f1db" className="underline hover:text-white">
                  F1DB
                </a>{' '}
                (
                <a
                  href="https://creativecommons.org/licenses/by/4.0/"
                  className="underline hover:text-white"
                >
                  CC BY 4.0
                </a>
                ), {DATA_AS_OF}.
              </p>
              <p>A fan site. Not associated with Formula 1, the FIA or any team.</p>
              <p>© {SEASON} i14u</p>
            </footer>
          </div>
        </MantineProvider>
      </body>
    </html>
  );
}
