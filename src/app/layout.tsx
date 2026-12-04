import type { Metadata } from 'next';
import { Inter, Montserrat, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import { LazyAuthModal } from '@/components/LazyAuthModal';
import { LanguageProvider } from '@/lib/i18n/language-context';
import { MotionProvider } from '@/components/motion/MotionProvider';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin', 'vietnamese'],
  weight: ['700', '800'],
  variable: '--font-montserrat',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-mono',
  display: 'swap',
});

const SITE_URL = 'https://te2sr.com';
const SITE_NAME = 'TE2SR';
const TITLE = 'TE2SR — Closed Testing 12 tester 14 ngày, App Store & Marketing App';
const DESCRIPTION =
  'Dịch vụ Google Play closed testing từ 300.000đ (12 tester thật × 14 ngày kèm phân tích kiểm tra lỗi tùy gói, hỗ trợ Production questionnaire), đăng tải App Store iOS từ 790.000đ và Marketing cho app từ 990.000đ.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: '%s — TE2SR' },
  description: DESCRIPTION,
  keywords: [
    'google play closed testing',
    'thuê tester google play',
    '12 tester 14 ngày',
    'kiểm thử app 300k',
    'đăng app lên app store',
    'đăng app lên google play',
    'dịch vụ publish app',
    'production questionnaire google play',
    'aso app store',
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    locale: 'vi_VN',
    alternateLocale: ['en_US', 'ja_JP', 'ko_KR', 'fr_FR', 'de_DE', 'es_ES', 'zh_CN'],
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'TE2SR — Closed Testing & App Store Publishing' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/og.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-16.png', type: 'image/png', sizes: '16x16' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${inter.variable} ${montserrat.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans">
        <MotionProvider>
          <LanguageProvider>
            <AuthProvider>
              {children}
              <LazyAuthModal />
            </AuthProvider>
          </LanguageProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
