import type { Metadata } from 'next';
import './globals.css';
import Script from 'next/script';

const siteUrl = 'https://artiosis.com';
const title = 'Website Design & AI Automation Agency | Artiosis';
const description = 'Explore Artiosis website packages from $599, social media marketing at $149 for month one then $299/month excluding ad spend, and AI automation for US and UK businesses.';

export const metadata: Metadata = {
  other: { 'business-profile-verification': 'RuVZJ2fqYQXFjP5LGyu52cDBODw1DG8kU2dbXtwlcFA' },
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, googleBot: { 'max-image-preview': 'large' } },
  openGraph: { type: 'website', siteName: 'Artiosis', title, description, url: '/', images: [{ url: '/artiosis-social.png', width: 1200, height: 630, alt: 'Artiosis web design and AI automation agency' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/artiosis-social.png'] },
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }], apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript
          dangerouslySetInnerHTML={{
            __html:
              '<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-T82RCRMC" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe>',
          }}
        />
        <Script src="https://www.googletagmanager.com/gtm.js?id=GTM-T82RCRMC" strategy="afterInteractive" />
        <Script id="google-tag" strategy="afterInteractive">{`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());`}</Script>
        {children}
      </body>
    </html>
  );
}
