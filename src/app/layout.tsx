import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import './globals.css';
import { Lato } from 'next/font/google';
import { BASE_PATH, siteConfig } from '@/config/site.config';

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
  title: {
    default: 'F1 2026 Race Calendar | Formula 1 Grand Prix Schedule',
    template: '%s | F1 2026 Calendar',
  },
  description: siteConfig.description,
  keywords: [
    'F1',
    'Formula 1',
    '2026 Calendar',
    'F1 Schedule',
    'Grand Prix',
    'Race Calendar',
    'Formula One',
  ],
  authors: [{ name: 'i14u' }],
  creator: 'i14u',
  publisher: 'i14u',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    title: 'F1 2026 Race Calendar | Formula 1 Grand Prix Schedule',
    description: 'Complete 2026 Formula 1 race calendar with customizable timezones',
    siteName: 'F1 2026 Calendar',
    images: [
      {
        url: `${BASE_PATH}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'F1 2026 Calendar Preview',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'F1 2026 Race Calendar',
    description: 'Complete 2026 Formula 1 race calendar with customizable timezones',
    creator: '@i14u',
    images: [`${BASE_PATH}/og-image.jpg`],
  },
  manifest: `${BASE_PATH}/site.webmanifest`,
  themeColor: siteConfig.themeColor,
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
    apple: [{ url: `${BASE_PATH}/icons/apple-icon-180.png`, sizes: '180x180', type: 'image/png' }],
    shortcut: [{ url: `${BASE_PATH}/icons/favicon.ico` }],
  },
};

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
        <MantineProvider>{children}</MantineProvider>
      </body>
    </html>
  );
}
