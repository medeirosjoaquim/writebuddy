import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import { AudioUnlock } from '@/components/AudioUnlock';
import { I18nProvider } from '@/components/I18nProvider';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';
import { SoundToggle } from '@/components/SoundToggle';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'WriteBuddy — learn to write letters',
  description: 'Trace letters and learn their sounds, with a finger or stylus.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon.svg', apple: '/icon.svg' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#fbf7f0',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <I18nProvider>
          <AudioUnlock />
          <SoundToggle />
          <LanguageSwitcher />
          <ServiceWorkerRegister />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
