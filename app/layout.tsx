import type { Metadata } from 'next';
import './globals.css';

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans-clean bg-[#120E11] text-[#F3EDF1] min-h-screen antialiased selection:bg-pink-500/30 selection:text-pink-200" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
