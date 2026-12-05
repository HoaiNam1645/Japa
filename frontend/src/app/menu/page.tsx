import Header from '@/components/Header'
import MenuSection from '@/components/MenuSection'
import Footer from '@/components/Footer'

export default function MenuPage() {
  return (
    <>
      <Header />
      <main className="bg-[#070707] pt-[120px]">
        <MenuSection />
      </main>
      <Footer />
    </>
  )
}
