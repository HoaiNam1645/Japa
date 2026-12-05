'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { useCart } from '@/context/CartContext'
import { useI18n } from '@/i18n/I18nContext'
import { formatCurrency } from '@/lib/currency'
import { useMenuCategories } from '@/lib/menuApi'
import { useStoreSettings } from '@/lib/storeApi'
import type { Locale } from '@/i18n/dictionary'
import type { MenuItem } from '@/types'
import { PlusIcon } from './Icons'
import WagyuText from './WagyuText'

const ASSET_ROOT = '/dishes/japa-pdf/new'

const WAGYU_COPY: Record<Locale, {
  selection: string
  intro: string
  steakTitle: string
  steakDescription: string
  ribsTitle: string
  ribsDescription: string
  add: string
  added: string
  explore: string
  chefAlt: string
}> = {
  vi: {
    selection: 'JAPA tuyển chọn thượng hạng',
    intro: 'Được tuyển chọn từ giống bò Wagyu danh tiếng Nhật Bản, nổi bật với những đường vân mỡ cẩm thạch tinh tế. Từng thớ thịt mềm tan, mang vị ngọt đậm đà cùng hương thơm béo tự nhiên.',
    steakTitle: 'Wagyu A5 Steak',
    steakDescription: 'Thăn lưng thượng hạng, nổi bật với vân mỡ cẩm thạch tuyệt đẹp, kết cấu mềm tan cùng vị béo ngọt đậm đà.',
    ribsTitle: 'Sườn rút xương Wagyu A5',
    ribsDescription: 'Thịt sườn bò Wagyu Nhật A5 không xương, thơm béo tự nhiên và mềm mọng.',
    add: 'Thêm món', added: 'Đã thêm', explore: 'Khám phá toàn bộ thực đơn', chefAlt: 'Đầu bếp JAPA chuẩn bị bò Wagyu A5',
  },
  de: {
    selection: 'JAPA Premiumauswahl',
    intro: 'Aus Japans renommierten Wagyu-Rindern ausgewählt, begeistert dieses Fleisch mit feinster Marmorierung, zartschmelzender Textur, kräftigem Umami und natürlich buttrigem Aroma.',
    steakTitle: 'Wagyu-A5-Steak',
    steakDescription: 'Erstklassiges Roastbeef mit feiner Marmorierung, zartschmelzender Textur und einem vollmundig-buttrigen Geschmack.',
    ribsTitle: 'Wagyu-A5-Short-Ribs ohne Knochen',
    ribsDescription: 'Japanische Wagyu-A5-Rippchen ohne Knochen – besonders zart, saftig und von Natur aus aromatisch.',
    add: 'Gericht hinzufügen', added: 'Hinzugefügt', explore: 'Gesamte Speisekarte entdecken', chefAlt: 'JAPA-Koch bei der Zubereitung von Wagyu A5',
  },
  en: {
    selection: 'JAPA Premium Selection',
    intro: "Selected from Japan's renowned Wagyu cattle, celebrated for exquisite marbling, rich umami and a naturally buttery, melt-in-your-mouth texture.",
    steakTitle: 'Wagyu A5 Steak',
    steakDescription: 'Premium striploin with exquisite marbling, a melt-in-your-mouth texture and a rich, naturally buttery flavor.',
    ribsTitle: 'A5 Boneless Wagyu Short Ribs',
    ribsDescription: 'Japanese A5 boneless Wagyu rib cap with natural richness and a tender, juicy texture.',
    add: 'Add dish', added: 'Added', explore: 'Explore the full menu', chefAlt: 'JAPA chef preparing Wagyu A5 beef',
  },
  ru: {
    selection: 'Премиальный выбор JAPA',
    intro: 'Отборная японская говядина Wagyu с изысканной мраморностью, насыщенным умами, естественным сливочным ароматом и тающей текстурой.',
    steakTitle: 'Стейк Wagyu A5',
    steakDescription: 'Премиальная поясничная часть с изысканной мраморностью, тающей текстурой и насыщенным сливочным вкусом.',
    ribsTitle: 'Бескостные рёбра Wagyu A5',
    ribsDescription: 'Японские бескостные рёбра Wagyu A5 с естественно насыщенным вкусом, нежной и сочной текстурой.',
    add: 'Добавить блюдо', added: 'Добавлено', explore: 'Посмотреть всё меню', chefAlt: 'Шеф JAPA готовит говядину Wagyu A5',
  },
  zh: {
    selection: 'JAPA 顶级甄选',
    intro: '严选自日本著名和牛，以细腻的大理石纹脂肪、浓郁鲜味、天然奶油香气和入口即化的口感而闻名。',
    steakTitle: 'A5 和牛排',
    steakDescription: '精选上等西冷，拥有细腻的大理石纹脂肪，入口即化，肉香浓郁并带有天然甘甜油脂风味。',
    ribsTitle: 'A5 无骨和牛肋条',
    ribsDescription: '日本 A5 无骨和牛肋条，脂香自然浓郁，肉质柔嫩多汁。',
    add: '添加菜品', added: '已添加', explore: '浏览完整菜单', chefAlt: 'JAPA 厨师正在准备 A5 和牛',
  },
  ja: {
    selection: 'JAPAプレミアムセレクション',
    intro: '日本が誇る和牛の中から厳選。美しい霜降り、濃厚な旨み、上品な脂の甘み、そしてとろけるような柔らかさをお楽しみください。',
    steakTitle: 'A5和牛ステーキ',
    steakDescription: '美しい霜降りが際立つ上質なサーロイン。とろける食感と、濃厚な旨み、上品な脂の甘みをお楽しみいただけます。',
    ribsTitle: 'A5和牛骨なしカルビ',
    ribsDescription: '自然なコクと脂の甘みを持つ、柔らかくジューシーな日本産A5和牛の骨なしカルビです。',
    add: '料理を追加', added: '追加済み', explore: 'メニューをすべて見る', chefAlt: 'A5和牛を調理するJAPAのシェフ',
  },
}

export default function WagyuExperience() {
  const { addItem } = useCart()
  const { locale } = useI18n()
  const { store } = useStoreSettings()
  const categories = useMenuCategories()
  const [addedId, setAddedId] = useState<string | null>(null)
  const wagyuItems = categories.find(category => category.id === 'japa-pdf-wagyu')?.items ?? []
  const steak = wagyuItems.find(item => item.id.endsWith('-90')) ?? wagyuItems[0]
  const ribs = wagyuItems.find(item => item.id.endsWith('-91')) ?? wagyuItems[1]
  const copy = WAGYU_COPY[locale]

  function addDish(item?: MenuItem) {
    if (!item?.price) return
    void addItem({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      dishId: item.dishId,
    })
    setAddedId(item.id)
    window.setTimeout(() => setAddedId(current => current === item.id ? null : current), 1400)
  }

  const addButton = (item?: MenuItem) => (
    <button
      type="button"
      disabled={!item?.price}
      onClick={() => addDish(item)}
      className="group inline-flex min-h-12 items-center gap-3 border border-[#a96f52]/75 bg-black/25 px-5 text-sm font-bold text-[#ead9cc] transition-all hover:-translate-y-0.5 hover:border-[#c58a68] hover:bg-[#7a3f2c] disabled:cursor-wait disabled:opacity-45 sm:px-6"
      style={{ borderRadius: '3px' }}
    >
      <span>{addedId === item?.id ? copy.added : copy.add}</span>
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#a96f52] text-[#fff8f1] transition-colors group-hover:bg-[#ead9cc] group-hover:text-[#6c3526]">
        <PlusIcon className="h-4 w-4" strokeWidth={2.5} />
      </span>
    </button>
  )

  const price = (item?: MenuItem) => item?.price
    ? formatCurrency(item.price, store?.currency ?? 'VND', locale)
    : '...'

  return (
    <main className="wagyu-page menu-background min-h-screen overflow-hidden text-[#eadfd5]">
      <section className="relative flex h-[100svh] min-h-[700px] items-end overflow-hidden border-b border-[#b98668]/20 pt-28">
        <Image
          src="/menu/hero/wagyu-full-v2.webp"
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="scale-105 object-cover object-center opacity-35 blur-2xl sm:scale-100 sm:opacity-0"
        />
        <Image
          src="/menu/hero/wagyu-full-v2.webp"
          alt={copy.chefAlt}
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-contain object-center sm:object-cover sm:object-[50%_52%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,2,2,.03)_0%,rgba(2,2,2,.04)_38%,rgba(4,3,2,.46)_72%,rgba(5,4,3,.9)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.18),transparent_22%,transparent_78%,rgba(0,0,0,.18))]" />

        <div className="wagyu-reveal relative z-10 mx-auto w-full max-w-5xl px-5 pb-8 text-center sm:px-8 sm:pb-12 lg:pb-14">
          <div className="mb-3 flex items-center justify-center gap-4 sm:mb-4">
            <span className="h-px w-12 bg-[#d5b39e]/60" />
            <Image src={`${ASSET_ROOT}/premium-beef.webp`} alt="Premium Beef" width={92} height={92} className="h-16 w-16 sm:h-20 sm:w-20" />
            <span className="h-px w-12 bg-[#d5b39e]/60" />
          </div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.32em] text-[#c98f70] sm:tracking-[0.42em]">{copy.selection}</p>
          <h1 className="font-display text-4xl font-bold uppercase tracking-[0.04em] text-[#d9b8a2] sm:text-6xl lg:text-7xl">
            <WagyuText text="Top Blade Wagyu" />
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-6 text-[#f0e5dc] sm:text-base sm:leading-7">
            <WagyuText text={copy.intro} />
          </p>
          <p className="mx-auto mt-3 hidden max-w-3xl font-serif text-sm leading-6 text-[#d8c7bb] sm:block">
            <WagyuText text="日本が誇る和牛の中から厳選。美しい霜降りと、とろけるような柔らかさ。肉本来の濃厚な旨みと上品な脂の甘みが広がる、至福の味わい。" />
          </p>
        </div>
      </section>

      <section className="relative mx-auto max-w-[1380px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="pointer-events-none absolute -left-48 top-1/4 h-96 w-96 rounded-full bg-[#8f2d0d]/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-52 bottom-20 h-[420px] w-[420px] rounded-full bg-[#c83228]/8 blur-3xl" />

        <article className="wagyu-reveal relative grid items-center gap-10 border-b border-[#b98668]/20 pb-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:pb-24">
          <div className="relative min-h-[330px] sm:min-h-[440px] lg:min-h-[560px]">
            <div className="absolute inset-[8%_4%] bg-[radial-gradient(circle,rgba(150,44,15,.22),transparent_65%)] blur-2xl" />
            <Image
              src={`${ASSET_ROOT}/wagyu-a5-steak-v2.webp`}
              alt="Wagyu A5 Steak 200gr"
              fill
              sizes="(max-width: 1024px) 100vw, 52vw"
              className="object-contain drop-shadow-[0_34px_30px_rgba(0,0,0,.78)]"
            />
          </div>

          <div className="relative lg:pr-8">
            <span className="text-sm font-bold tracking-[0.3em] text-[#c98f70]">90.</span>
            <h2 className="mt-3 font-display text-4xl font-bold uppercase leading-[1.08] text-[#d9b8a2] sm:text-5xl lg:text-6xl">
              <WagyuText text={copy.steakTitle} />
              <span className="ml-3 text-lg font-normal normal-case text-[#c9ad9b] sm:text-2xl">200gr</span>
            </h2>
            <p className="mt-7 max-w-xl text-base leading-8 text-[#e2d4ca] sm:text-lg">
              <WagyuText text={copy.steakDescription} />
            </p>
            <p className="mt-4 font-serif text-base italic text-[#cdbbad]"><WagyuText text="Wagyu A5 Steak · A5和牛ステーキ" /></p>
            <div className="mt-9 flex flex-wrap items-center gap-4 sm:gap-6">
              <span className="border border-[#a96f52]/75 bg-[#0b0b0b] px-5 py-3 font-display text-3xl font-bold text-[#d5a588] sm:text-4xl" style={{ borderRadius: '3px' }}>
                {price(steak)}
              </span>
              {addButton(steak)}
            </div>
          </div>
        </article>

        <article className="wagyu-reveal relative grid items-center gap-10 pt-16 lg:grid-cols-[.9fr_1.1fr] lg:gap-16 lg:pt-24">
          <div className="relative z-10 lg:pl-8">
            <span className="text-sm font-bold tracking-[0.3em] text-[#c98f70]">91.</span>
            <h2 className="mt-3 font-display text-4xl font-bold uppercase leading-[1.08] text-[#d9b8a2] sm:text-5xl lg:text-6xl">
              <WagyuText text={copy.ribsTitle} />
            </h2>
            <p className="mt-7 max-w-xl text-base leading-8 text-[#e2d4ca] sm:text-lg">
              <WagyuText text={copy.ribsDescription} />
            </p>
            <p className="mt-4 font-serif text-base italic text-[#cdbbad]"><WagyuText text="A5 Boneless Wagyu Short Ribs 150g" /></p>
            <p className="mt-1 font-serif text-base text-[#bda99b]"><WagyuText text="A5和牛骨なしカルビ 150g" /></p>
            <div className="mt-9 flex flex-wrap items-center gap-4 sm:gap-6">
              <span className="border border-[#a96f52]/75 bg-[#0b0b0b] px-5 py-3 font-display text-3xl font-bold text-[#d5a588] sm:text-4xl" style={{ borderRadius: '3px' }}>
                {price(ribs)}
              </span>
              {addButton(ribs)}
            </div>
          </div>

          <div className="relative min-h-[340px] sm:min-h-[470px] lg:min-h-[590px]">
            <div className="absolute inset-[5%] bg-[radial-gradient(circle,rgba(139,38,12,.2),transparent_66%)] blur-2xl" />
            <Image
              src={`${ASSET_ROOT}/wagyu-a5-short-ribs-v2.webp`}
              alt="Sườn rút xương Wagyu A5 150g"
              fill
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-contain drop-shadow-[0_34px_30px_rgba(0,0,0,.78)]"
            />
            <Image src={`${ASSET_ROOT}/premium-beef.webp`} alt="" width={130} height={130} className="absolute right-[4%] top-[4%] h-24 w-24 drop-shadow-xl sm:h-32 sm:w-32" />
          </div>
        </article>

        <div className="mt-20 flex justify-center">
          <Link href="/#menu" className="border-b border-[#b98668]/45 pb-1 text-sm font-bold uppercase tracking-[0.24em] text-[#d9b8a2] transition-colors hover:text-[#f0d2bf]">
            {copy.explore}
          </Link>
        </div>
      </section>
    </main>
  )
}
