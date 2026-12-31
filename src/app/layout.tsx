import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Providers from '@/components/providers/providers';
import Header from '@/shared/components/layout/header';
import { Suspense } from 'react';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    template: '%s | NEXT.js',
    default: 'NEXT.js',
  },
  description: 'Practice app by Next.js',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${geistSans.className} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>
          <Suspense fallback={<div>Loading...</div>}>
            <Header />
          </Suspense>

          {children}

          {/* <Script src="https://google-analytics.com/analytics.js"  strategy="lazyOnload"/> */}
        </Providers>
      </body>
    </html>
  );
}
