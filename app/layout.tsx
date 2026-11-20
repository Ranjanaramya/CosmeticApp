import type {Metadata} from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-cormorant',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Élixir Botanique | Luxury Cosmetics & Skincare',
  description: 'Discover clean luxury cosmetics, botanical skincare, serums, and artisanal beauty essentials. Filter by category, brand, and curate your saved favorites.',
  openGraph: {
    title: 'Élixir Botanique | Luxury Cosmetics & Skincare',
    description: 'Discover clean luxury cosmetics, botanical skincare, serums, and artisanal beauty essentials. Filter by category, brand, and curate your saved favorites.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Élixir Botanique | Luxury Cosmetics & Skincare',
    description: 'Discover clean luxury cosmetics, botanical skincare, serums, and artisanal beauty essentials. Filter by category, brand, and curate your saved favorites.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${plusJakarta.variable}`}>
      <body className="font-sans-clean bg-[#120E11] text-[#F3EDF1] min-h-screen antialiased selection:bg-pink-500/30 selection:text-pink-200" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

