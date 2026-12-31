import './globals.css';
import { Suspense } from 'react';
import { APP_NAME } from '@/lib/config';
import WhopPixel from '@/components/WhopPixel';

export const metadata = {
  metadataBase: new URL('https://www.look-pay.com'),
  title: APP_NAME + ' · trouve des marques qui te paient pour tes vidéos',
  description: 'Une banque de marques SaaS et e-commerce, un message prêt à envoyer, un seul tournage pour toutes tes vidéos. Sans commission.',
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#12224a' };

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://cdn.whop.com" crossOrigin="" />
        <link rel="preconnect" href="https://t.whop.tw" crossOrigin="" />
        <link rel="preconnect" href="https://api.whop.com" crossOrigin="" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Unbounded:wght@700;800&display=swap" rel="stylesheet" />
      </head>
      <body><Suspense fallback={null}><WhopPixel /></Suspense>{children}</body>
    </html>
  );
}
