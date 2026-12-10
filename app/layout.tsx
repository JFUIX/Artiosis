import type { Metadata } from 'next';
import './globals.css';
import Script from 'next/script';

const siteUrl = 'https://artiosis.com';
const title = 'Artiosis | Web Design & AI Automation Agency';
const description = 'Artiosis creates custom websites, AI automations and digital solutions for growing businesses in the US and UK. Explore our work and start a project.';

export const metadata: Metadata = {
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
              '<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-TBN32QPK" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe>',
          }}
        />
        <Script src="https://www.googletagmanager.com/gtm.js?id=GTM-TBN32QPK" strategy="afterInteractive" />
        <Script id="google-tag" strategy="afterInteractive">{`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());`}</Script>
        {children}
      </body>
    </html>
  );
}
