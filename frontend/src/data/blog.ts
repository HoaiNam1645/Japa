export type BlogStatus = 'draft' | 'published' | 'deleted'

export type BlogBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; id: string; text: string }
  | { type: 'quote'; text: string; attribution?: string }
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'video'; src: string; poster?: string; caption?: string }
  | { type: 'list'; items: string[] }

export interface BlogTranslation {
  locale: Locale
  title: string
  excerpt: string
  seoTitle: string
  seoDescription: string
  content: BlogBlock[]
}

export interface BlogMediaVideo {
  src: string
  poster?: string
}

export interface BlogPost {
  id: string
  slug: string
  status: BlogStatus
  category: string
  categoryLabel: string
  coverImage: string
  coverVideo?: string
  images?: string[]
  videos?: BlogMediaVideo[]
  author: string
  publishedAt: string | null
  scheduledAt: string | null
  featured: boolean
  readingMinutes: number
  views: number
  translations: BlogTranslation[]
}

export const legacyBlogPosts: BlogPost[] = [
  {
    id: 'post-001',
    slug: 'omakase-die-kunst-des-vertrauens',
    status: 'published',
    category: 'culture',
    categoryLabel: 'Esskultur',
    coverImage: '/menu/tom-rang-bo-toi.jpg',
    coverVideo: '/gallery/chef-finishing-dish.mp4',
    images: [
      '/menu/tom-rang-bo-toi.jpg',
      '/menu/gyoza.jpg',
      '/menu/ha-cao.jpg',
      '/menu/edamame.jpg',
      '/menu/vorspeise-platte.jpg',
    ],
    videos: [
      { src: '/gallery/chef-finishing-dish.mp4', poster: '/menu/tom-rang-bo-toi.jpg' },
      { src: '/gallery/chef-grating-cheese.mp4', poster: '/menu/gyoza-veggie.jpg' },
      { src: '/gallery/dessert-finishing.mp4', poster: '/menu/curry-tofu.jpg' },
    ],
    author: 'JAPA Kitchen',
    publishedAt: '2026-09-28T09:00:00.000Z',
    scheduledAt: null,
    featured: true,
    readingMinutes: 7,
    views: 1284,
    translations: [
      {
        locale: 'de',
        title: 'Omakase: Die stille Kunst, dem Koch zu vertrauen',
        excerpt: 'Warum ein Menü ohne Auswahl nicht weniger Freiheit, sondern mehr Aufmerksamkeit bedeuten kann.',
        seoTitle: 'Omakase in Da Nang: Die Kunst japanischer Gastfreundschaft',
        seoDescription: 'Entdecken Sie die Philosophie hinter Omakase und wie JAPA saisonale Zutaten, Präzision und Gastfreundschaft verbindet.',
        content: [
          { type: 'paragraph', text: 'Omakase bedeutet wörtlich: „Ich überlasse es Ihnen.“ Es ist keine bloße Menüform, sondern eine leise Vereinbarung zwischen Gast und Küche. Der Koch beobachtet Saison, Temperatur, Textur und Rhythmus – und verwandelt daraus eine persönliche Abfolge.' },
          { type: 'heading', id: 'vertrauen', text: 'Vertrauen ist die erste Zutat' },
          { type: 'paragraph', text: 'In einer Zeit, in der jede Entscheidung sofort verfügbar ist, wirkt Omakase fast radikal. Der Gast muss nichts vergleichen. Stattdessen entsteht Raum, einen Geschmack wirklich wahrzunehmen und den Übergang zum nächsten Gang zu erleben.' },
          { type: 'quote', text: 'Ein gutes Omakase überrascht nicht um der Überraschung willen. Es führt den Gast mit Klarheit und Respekt.', attribution: 'JAPA Kitchen' },
          { type: 'video', src: '/gallery/chef-finishing-dish.mp4', poster: '/menu/tom-rang-bo-toi.jpg', caption: 'Der letzte Handgriff entscheidet über Temperatur, Glanz und Balance.' },
          { type: 'heading', id: 'saison', text: 'Die Saison schreibt das Menü' },
          { type: 'paragraph', text: 'Wir arbeiten mit dem, was an diesem Tag seine beste Form erreicht hat. Ein Gericht kann vertraut wirken und trotzdem anders schmecken als beim letzten Besuch – weil Reife, Herkunft und Wetter niemals identisch sind.' },
          { type: 'list', items: ['Leichte, klare Aromen eröffnen das Menü.', 'Warme und gegrillte Gerichte bilden den ruhigen Mittelpunkt.', 'Ein frischer Abschluss lässt den Geschmack lange nachklingen.'] },
          { type: 'image', src: '/menu/gyoza.jpg', alt: 'Japanisch inspirierte Gyoza bei JAPA Restaurant', caption: 'Handwerk zeigt sich oft in den kleinsten Falten.' },
          { type: 'heading', id: 'erlebnis', text: 'Ein Abend, der nicht laut sein muss' },
          { type: 'paragraph', text: 'Omakase lebt von Nähe, Timing und Aufmerksamkeit. Es ist ein Abend für Menschen, die neugierig bleiben möchten – und bereit sind, sich für einige Gänge führen zu lassen.' },
        ],
      },
      {
        locale: 'en',
        title: 'Omakase: The quiet art of trusting the chef',
        excerpt: 'Why a menu without choices can create more attention, presence and discovery.',
        seoTitle: 'Omakase in Da Nang: Japanese hospitality at JAPA',
        seoDescription: 'Discover the philosophy of omakase and how JAPA combines seasonality, precision and hospitality.',
        content: [],
      },
    ],
  },
  {
    id: 'post-002',
    slug: 'fuenf-regeln-fuer-gutes-sushi',
    status: 'published',
    category: 'knowledge',
    categoryLabel: 'Wissen',
    coverImage: '/menu/ha-cao.jpg',
    images: ['/menu/ha-cao.jpg', '/menu/gyoza.jpg', '/menu/sommerrollen.jpg'],
    author: 'JAPA Editorial',
    publishedAt: '2026-09-20T10:30:00.000Z',
    scheduledAt: null,
    featured: false,
    readingMinutes: 5,
    views: 836,
    translations: [{
      locale: 'de',
      title: 'Fünf kleine Regeln für einen großen Sushi-Moment',
      excerpt: 'Von der Temperatur des Reises bis zur richtigen Menge Sojasauce: Details, die den Unterschied machen.',
      seoTitle: 'Sushi richtig genießen: 5 Regeln von JAPA Restaurant',
      seoDescription: 'So genießen Sie Sushi bewusster: Reis, Sojasauce, Ingwer und die ideale Reihenfolge einfach erklärt.',
      content: [
        { type: 'paragraph', text: 'Sushi ist präzise, aber nicht steif. Einige einfache Gewohnheiten helfen dabei, Temperatur, Textur und Balance so zu erleben, wie sie gedacht sind.' },
        { type: 'heading', id: 'reis', text: 'Der Reis ist nicht nur Begleitung' },
        { type: 'paragraph', text: 'Seine Temperatur, Säure und Lockerheit bestimmen den Charakter jedes Stücks. Gutes Sushi sollte deshalb möglichst frisch serviert und direkt gegessen werden.' },
        { type: 'list', items: ['Sojasauce sparsam verwenden.', 'Ingwer zwischen den Stücken essen.', 'Leichte Aromen vor kräftigen wählen.', 'Nigiri darf mit der Hand gegessen werden.', 'Ein Stück möglichst in einem Bissen genießen.'] },
      ],
    }],
  },
  {
    id: 'post-003',
    slug: 'ein-abend-hinter-der-theke',
    status: 'published',
    category: 'behind-scenes',
    categoryLabel: 'Hinter den Kulissen',
    coverImage: '/menu/gyoza-veggie.jpg',
    coverVideo: '/gallery/chef-grating-cheese.mp4',
    images: ['/menu/gyoza-veggie.jpg', '/menu/curry-tofu.jpg'],
    videos: [
      { src: '/gallery/chef-grating-cheese.mp4', poster: '/menu/gyoza-veggie.jpg' },
      { src: '/gallery/fresh-basil.mp4', poster: '/menu/edamame.jpg' },
    ],
    author: 'JAPA Team',
    publishedAt: '2026-09-12T15:00:00.000Z',
    scheduledAt: null,
    featured: false,
    readingMinutes: 4,
    views: 692,
    translations: [{
      locale: 'de',
      title: 'Ein Abend hinter der Theke',
      excerpt: 'Vom ersten Messerzug bis zum letzten Teller: So entsteht der ruhige Rhythmus eines Abends bei JAPA.',
      seoTitle: 'Hinter den Kulissen im JAPA Restaurant Da Nang',
      seoDescription: 'Begleiten Sie unser Küchenteam durch einen Abend voller Vorbereitung, Präzision und japanischer Gastfreundschaft.',
      content: [
        { type: 'paragraph', text: 'Lange bevor der erste Gast Platz nimmt, beginnt die Küche ihren Rhythmus. Brühen werden geprüft, Messer geschärft und jede Station auf wenige, klare Bewegungen vorbereitet.' },
        { type: 'video', src: '/gallery/chef-grating-cheese.mp4', poster: '/menu/gyoza-veggie.jpg', caption: 'Konzentration, bevor der Service beginnt.' },
      ],
    }],
  },
  {
    id: 'post-006',
    slug: 'ein-tisch-voller-lieblingsgerichte',
    status: 'published',
    category: 'seasonal',
    categoryLabel: 'Saison',
    coverImage: '/menu/vorspeise-platte.jpg',
    images: [
      '/menu/vorspeise-platte.jpg',
      '/menu/pad-thai.jpg',
      '/menu/gebratene-garnelen.jpg',
      '/menu/pho.jpg',
    ],
    author: 'JAPA Kitchen',
    publishedAt: '2026-09-06T11:00:00.000Z',
    scheduledAt: null,
    featured: false,
    readingMinutes: 2,
    views: 574,
    translations: [{
      locale: 'de',
      title: 'Ein Tisch voller Lieblingsgerichte',
      excerpt: 'Ein Abend, viele Schalen und genau die richtige Gesellschaft.',
      seoTitle: 'Gemeinsam genießen bei JAPA Restaurant',
      seoDescription: 'Ein Tisch voller asiatischer Lieblingsgerichte zum Teilen bei JAPA.',
      content: [
        { type: 'paragraph', text: 'Die schönsten Abende beginnen oft ohne großen Plan: ein paar Lieblingsgerichte in die Mitte, warme Schalen und genug Zeit zum Teilen.' },
      ],
    }],
  },
  {
    id: 'post-007',
    slug: 'frische-kraeuter-jeden-morgen',
    status: 'published',
    category: 'ingredients',
    categoryLabel: 'Zutaten',
    coverImage: '/menu/edamame.jpg',
    coverVideo: '/gallery/fresh-basil.mp4',
    images: ['/menu/edamame.jpg', '/menu/salat.jpg'],
    videos: [{ src: '/gallery/fresh-basil.mp4', poster: '/menu/edamame.jpg' }],
    author: 'JAPA Team',
    publishedAt: '2026-08-30T08:15:00.000Z',
    scheduledAt: null,
    featured: false,
    readingMinutes: 2,
    views: 451,
    translations: [{
      locale: 'de',
      title: 'Frische Kräuter, jeden Morgen',
      excerpt: 'Duft, Farbe und Frische entstehen schon lange vor dem ersten Teller.',
      seoTitle: 'Frische Kräuter in der JAPA Küche',
      seoDescription: 'Ein kurzer Blick auf die frischen Zutaten und Kräuter in unserer Küche.',
      content: [
        { type: 'paragraph', text: 'Basilikum, Koriander und Minze werden jeden Morgen geprüft. Nur was frisch duftet und lebendig aussieht, findet seinen Weg auf den Teller.' },
      ],
    }],
  },
  {
    id: 'post-008',
    slug: 'dessert-der-letzte-moment',
    status: 'published',
    category: 'behind-scenes',
    categoryLabel: 'Hinter den Kulissen',
    coverImage: '/menu/mango-sosse.jpg',
    coverVideo: '/gallery/dessert-finishing.mp4',
    images: ['/menu/mango-sosse.jpg', '/menu/curry-tofu.jpg', '/menu/tom-rang-bo-toi.jpg'],
    videos: [{ src: '/gallery/dessert-finishing.mp4', poster: '/menu/mango-sosse.jpg' }],
    author: 'JAPA Kitchen',
    publishedAt: '2026-08-22T17:45:00.000Z',
    scheduledAt: null,
    featured: false,
    readingMinutes: 2,
    views: 398,
    translations: [{
      locale: 'de',
      title: 'Der letzte Handgriff beim Dessert',
      excerpt: 'Ein ruhiger Abschluss braucht dieselbe Aufmerksamkeit wie der erste Gang.',
      seoTitle: 'Dessert hinter den Kulissen bei JAPA',
      seoDescription: 'So vollendet das Küchenteam die Desserts kurz vor dem Servieren.',
      content: [
        { type: 'paragraph', text: 'Erst kurz vor dem Servieren kommen die letzten Details hinzu. So bleiben Temperatur, Textur und Duft genau in Balance.' },
      ],
    }],
  },
  {
    id: 'post-004',
    slug: 'matcha-mehr-als-ein-trend',
    status: 'draft',
    category: 'ingredients',
    categoryLabel: 'Zutaten',
    coverImage: '/menu/edamame.jpg',
    author: 'JAPA Editorial',
    publishedAt: null,
    scheduledAt: null,
    featured: false,
    readingMinutes: 6,
    views: 0,
    translations: [{
      locale: 'de',
      title: 'Matcha: Mehr als eine Farbe, mehr als ein Trend',
      excerpt: 'Was hochwertigen Matcha ausmacht und warum seine Bitterkeit so faszinierend sein kann.',
      seoTitle: 'Matcha verstehen: Herkunft, Qualität und Geschmack',
      seoDescription: 'JAPA erklärt, woran man hochwertigen Matcha erkennt und wie sich sein Geschmack entfaltet.',
      content: [],
    }],
  },
  {
    id: 'post-005',
    slug: 'herbstmenue-2026',
    status: 'draft',
    category: 'seasonal',
    categoryLabel: 'Saison',
    coverImage: '/menu/curry-tofu.jpg',
    author: 'JAPA Kitchen',
    publishedAt: null,
    scheduledAt: null,
    featured: false,
    readingMinutes: 3,
    views: 0,
    translations: [{
      locale: 'de',
      title: 'Notizen zum Herbstmenü 2026',
      excerpt: 'Pilze, Rauch und klare Brühen bilden den Ausgangspunkt unseres nächsten saisonalen Menüs.',
      seoTitle: 'Herbstmenü 2026 im JAPA Restaurant',
      seoDescription: 'Ein erster Blick auf die Ideen und Zutaten für das kommende Herbstmenü bei JAPA.',
      content: [],
    }],
  },
]

export const blogPosts: BlogPost[] = []

export const publishedBlogPosts = blogPosts.filter(post => post.status === 'published')

export function getBlogPost(slug: string) {
  return blogPosts.find(post => post.slug === slug)
}

export function getBlogTranslation(post: BlogPost, locale: Locale = 'de') {
  return post.translations.find(item => item.locale === locale)
    ?? post.translations.find(item => item.locale === 'en')
    ?? post.translations.find(item => item.locale === 'de')
    ?? post.translations[0]
    ?? { locale, title: '', excerpt: '', seoTitle: '', seoDescription: '', content: [] }
}

export function getBlogImages(post: BlogPost) {
  return (post.images?.length ? post.images : [post.coverImage]).slice(0, 5)
}

export function getBlogVideos(post: BlogPost) {
  const videos = post.videos?.length
    ? post.videos
    : post.coverVideo
      ? [{ src: post.coverVideo, poster: post.coverImage }]
      : []
  return videos.slice(0, 3)
}

// Social posts are displayed as the exact text entered by the author, without
// converting it into an editorial article layout.
export function getBlogBody(post: BlogPost, locale: Locale = 'de') {
  const copy = getBlogTranslation(post, locale)
  const body = copy.content.flatMap(block => {
    if (block.type === 'paragraph' || block.type === 'heading' || block.type === 'quote') return [block.text]
    if (block.type === 'list') return block.items
    return []
  })

  return [copy.excerpt, ...body].filter(Boolean).join('\n\n')
}

export function formatBlogDate(value: string | null, locale = 'de-DE') {
  if (!value) return '—'
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(value))
}

export const blogCategories = [
  { id: 'all', label: 'Alle Beiträge' },
  { id: 'culture', label: 'Esskultur' },
  { id: 'knowledge', label: 'Wissen' },
  { id: 'behind-scenes', label: 'Hinter den Kulissen' },
  { id: 'ingredients', label: 'Zutaten' },
  { id: 'seasonal', label: 'Saison' },
]
import type { Locale } from '@/i18n/dictionary'

