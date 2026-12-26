import type { Metadata, Viewport } from 'next';
import './globals.css';

const SITE_URL = 'https://rc.codeghost.site';
const PARENT_URL = 'https://codeghost.site';
const TITLE = 'React Compiler by Code Ghost — In-Browser Playground';
const DESCRIPTION =
  'Build, compile, and preview React, TypeScript, and Tailwind CSS apps live in your browser with React Compiler by Code Ghost (Digital Ghost).';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#140D08' },
    { media: '(prefers-color-scheme: light)', color: '#F7F1E8' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  manifest: '/manifest.json',
  applicationName: 'React Compiler',
  keywords: [
    'React Compiler',
    'Code Ghost',
    'Digital Ghost',
    'codeghost.site',
    'rc.codeghost.site',
    'React playground',
    'TypeScript playground',
    'Babel standalone',
    'Tailwind CSS',
    'PWA',
  ],
  authors: [
    { name: 'Code Ghost', url: PARENT_URL },
    { name: 'Digital Ghost', url: PARENT_URL },
  ],
  creator: 'Code Ghost',
  publisher: 'Digital Ghost',
  alternates: {
    canonical: SITE_URL,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'React Compiler',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    shortcut: '/favicon.ico',
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: 'React Compiler · Code Ghost',
    type: 'website',
    images: [
      {
        url: '/assets/aistudio/1798311310490_d1869302.jpg',
        width: 2688,
        height: 1512,
        alt: 'React Compiler by Code Ghost — Digital Ghost',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/assets/aistudio/1798311310490_d1869302.jpg'],
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'React Compiler',
  alternateName: ['Code Ghost React Compiler', 'Digital Ghost React Compiler'],
  url: SITE_URL,
  description: DESCRIPTION,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'All',
  creator: {
    '@type': 'Organization',
    name: 'Code Ghost',
    alternateName: 'Digital Ghost',
    url: PARENT_URL,
  },
  publisher: {
    '@type': 'Organization',
    name: 'Digital Ghost',
    url: PARENT_URL,
  },
  sameAs: [PARENT_URL, SITE_URL],
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="React Compiler" />
        <meta name="author" content="Code Ghost — Digital Ghost" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="canonical" href={SITE_URL} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="antialiased selection:bg-[#D49A55]/35 selection:text-[#FBF4EA] overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}
