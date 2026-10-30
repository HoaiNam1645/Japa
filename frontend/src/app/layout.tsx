import type { Metadata } from 'next'
import { Playfair_Display, Nunito, Caveat, Permanent_Marker, Outfit } from 'next/font/google'
import './globals.css'
import { CartProvider } from '@/context/CartContext'
import { AuthProvider } from '@/context/AuthContext'
import { I18nProvider } from '@/i18n/I18nContext'
import { menuCategories, restaurantInfo } from '@/data/menu'
import { STORE_FALLBACK } from '@/config/store'
import PromoBanner from '@/components/PromoBanner'
import CartDrawer from '@/components/CartDrawer'

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  display: 'swap',
})

const nunito = Nunito({
  variable: '--font-nunito',
  subsets: ['latin'],
  display: 'swap',
})

const caveat = Caveat({
  variable: '--font-caveat',
  subsets: ['latin'],
  display: 'swap',
})

const permanentMarker = Permanent_Marker({
  variable: '--font-marker',
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
})

const outfit = Outfit({
  variable: '--font-outfit',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'JAPA Restaurant Da Nang — Japanese Dining',
    template: '%s | JAPA Restaurant',
  },
  description:
    'JAPA Restaurant in Da Nang — japanische Esskultur, moderne Gastfreundschaft und sorgfältig zubereitete Gerichte.',
  keywords: [
    'JAPA Restaurant',
    'Japanese restaurant Da Nang',
    'nha hang Nhat Da Nang',
    'Japanese dining',
    '日本料理',
  ],
  authors: [{ name: 'JAPA Restaurant' }],
  creator: 'JAPA Restaurant',
  publisher: 'JAPA Restaurant',
  formatDetection: { telephone: true, email: true, address: true },
  metadataBase: new URL(STORE_FALLBACK.url),
  // Canonical — "ép" URL chính thức cho SEO (site chạy trên nhiều domain/IP,
  // Google chỉ index saigonwok.com)
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'de_DE',
    url: STORE_FALLBACK.url,
    siteName: 'JAPA Restaurant',
    title: 'JAPA Restaurant Da Nang — Japanese Dining',
    description:
      'Japanische Esskultur, moderne Gastfreundschaft und sorgfältig zubereitete Gerichte im Herzen von Da Nang.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'JAPA Restaurant Da Nang',
    description: 'Japanese dining, crafted with balance and precision.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
}

const restaurantJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: STORE_FALLBACK.name,
  description: restaurantInfo.description,
  address: {
    '@type': 'PostalAddress',
    streetAddress:    STORE_FALLBACK.address.street,
    addressLocality:  STORE_FALLBACK.address.locality,
    postalCode:       STORE_FALLBACK.address.postalCode,
    addressCountry:   STORE_FALLBACK.address.country,
  },
  openingHoursSpecification: STORE_FALLBACK.openingHours.map(w => ({
    '@type':   'OpeningHoursSpecification',
    dayOfWeek: w.days,
    opens:     w.opens,
    closes:    w.close,
  })),
  servesCuisine: STORE_FALLBACK.cuisines,
  priceRange:    STORE_FALLBACK.priceRange,
  url:           STORE_FALLBACK.url,
  hasMenu: {
    '@type': 'Menu',
    name: 'JAPA Restaurant Menu',
    hasMenuSection: menuCategories.map((cat) => ({
      '@type': 'MenuSection',
      name: cat.name,
      hasMenuItem: cat.items.map((item) => ({
        '@type': 'MenuItem',
        name: item.name,
        description: item.description,
        offers: {
          '@type': 'Offer',
          price: item.price ?? item.variants?.[0]?.price,
          priceCurrency: 'VND',
        },
      })),
    })),
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${playfair.variable} ${nunito.variable} ${caveat.variable} ${permanentMarker.variable} ${outfit.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantJsonLd) }}
        />
      </head>
      <body data-storefront-theme="japa" className="min-h-screen flex flex-col">
        <I18nProvider>
          <AuthProvider>
            <CartProvider>
              <PromoBanner />
              {children}
              <CartDrawer />
            </CartProvider>
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  )
}
