import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import QueryProvider from '@/components/providers/QueryProvider';
import ThemeProvider from '@/components/providers/ThemeProvider';

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  title: {
    default: 'Your Store PH — Shop the Philippines',
    template: '%s | Your Store PH',
  },
  description: 'Shop quality Philippine products online. Fast delivery via LBC, J&T Express, and Ninja Van. Pay with GCash, Maya, DragonPay, PayPal, or COD.',
  keywords: ['online shopping Philippines', 'GCash', 'Maya', 'COD', 'Filipino products'],
  authors: [{ name: 'Your Store PH' }],
  openGraph: {
    type: 'website',
    locale: 'en_PH',
    url: process.env.NEXT_PUBLIC_SITE_URL,
    siteName: 'Your Store PH',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <QueryProvider>
          <ThemeProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { background: '#1f2937', color: '#fff', borderRadius: '8px' },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
