import type { Metadata } from 'next'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import WagyuExperience from '@/components/WagyuExperience'

export const metadata: Metadata = {
  title: 'Wagyu A5',
  description: 'Khám phá Wagyu A5 thượng hạng tại JAPA Restaurant Đà Nẵng: Wagyu A5 Steak và sườn rút xương Wagyu A5.',
  alternates: { canonical: '/wagyu' },
  openGraph: {
    title: 'Wagyu A5 | JAPA Restaurant',
    description: 'Wagyu A5 thượng hạng với vân mỡ cẩm thạch, mềm tan và đậm vị.',
    images: ['/menu/hero/wagyu-full-v2.webp'],
  },
}

export default function WagyuPage() {
  return (
    <>
      <Header />
      <WagyuExperience />
      <Footer />
    </>
  )
}
