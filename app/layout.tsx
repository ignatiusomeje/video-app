import type { Metadata } from 'next';
import { Fraunces, Geologica, Source_Code_Pro } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/AppProviders';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['600'],
  variable: '--font-fraunces',
  display: 'swap',
});

const geologica = Geologica({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-geologica',
  display: 'swap',
});

const sourceCodePro = Source_Code_Pro({
  subsets: ['latin'],
  weight: ['500'],
  variable: '--font-source-code-pro',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ReelLeaf — Subscribed Video Vault',
  description:
    'Subscribed HD and 4K video vault with email verification, plan selection, subscriber downloads, and admin catalog management.',
  openGraph: {
    title: 'ReelLeaf — Subscribed Video Vault',
    description:
      'Subscribed HD and 4K video vault with email verification, plan selection, subscriber downloads, and admin catalog management.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ReelLeaf — Subscribed Video Vault',
    description:
      'Subscribed HD and 4K video vault with email verification, plan selection, subscriber downloads, and admin catalog management.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${geologica.variable} ${sourceCodePro.variable}`}
    >
      <body
        className="bg-light-surface text-light-on-surface font-body antialiased min-h-screen"
        suppressHydrationWarning
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
