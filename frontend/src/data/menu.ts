const img = (id: string) =>
  `https://images.unsplash.com/${id}?w=800&auto=format&fit=crop&q=75`

export const restaurantInfo = {
  name: 'JAPA Restaurant',
  tagline: 'Japanese dining — tradition, balance, precision',
  description: 'Nhà hàng Nhật giữa lòng Đà Nẵng — sushi, sashimi, wagyu và ẩm thực Nhật được chế biến tỉ mỉ.',
}

export const galleryImages = [
  '/gallery/japa/gallery-japa-01.webp',
  '/gallery/japa/gallery-japa-02.webp',
  '/gallery/japa/gallery-japa-03.webp',
  '/gallery/japa/gallery-japa-04.webp',
  '/gallery/japa/gallery-japa-05.webp',
  '/gallery/japa/gallery-japa-06.webp',
  '/gallery/japa/gallery-japa-07.webp',
  '/gallery/japa/gallery-japa-08.webp',
]

// Local, royalty-free Coverr clips. Keeping them local avoids third-party
// playback failures and makes the final gallery row deterministic.
export const galleryVideos = [
  '/gallery/chef-finishing-dish.mp4',
  '/gallery/chef-grating-cheese.mp4',
  '/gallery/fresh-basil.mp4',
  '/gallery/dessert-finishing.mp4',
]

export const heroImages = {
  main: img('photo-1583224944844-5b268c057a99'), // food spread
  ambience1: img('photo-1517248135467-4c7edcad34c4'), // restaurant interior
  ambience2: img('photo-1414235077428-338989a2e8c0'), // dining
}
