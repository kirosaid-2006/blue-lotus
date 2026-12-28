import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope, Cairo } from 'next/font/google';
import './globals.css';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap',
});

const cairo = Cairo({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-cairo',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Blue Lotus Skincare | العناية الطبيعية الفاخرة بالبشرة والشعر',
  description:
    'براند Blue Lotus Skincare للعناية الطبيعية الفاخرة بالبشرة والشعر — تركيبات مدروسة بخلاصة زهرة اللوتس الزرقاء ومكونات فعالة لإشراقة ونعومة تدوم.',
  keywords: [
    'Blue Lotus Skincare',
    'Skin Care',
    'Hair Care',
    'Organic Soap',
    'كريمات طبيعية',
    'ترطيب البشرة',
    'كريم تفتيح',
    'زيت جاف',
  ],
  icons: {
    icon: '/logo.jpg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`h-full ${cormorantGaramond.variable} ${manrope.variable} ${cairo.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-[#FBF9F5] text-[#0D2B55] font-sans antialiased selection:bg-[#D4AF37]/25 selection:text-[#0D2B55]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
