export interface MenuCategoryVisual {
  accent: string
  deep: string
  warm: string
}

const visual = (accent: string, deep = '#260b08', warm = '#6f1d14'): MenuCategoryVisual => ({ accent, deep, warm })

const categoryVisuals: Record<string, MenuCategoryVisual> = {
  'japa-pdf-khai-vi': visual('#f28b45', '#301008', '#8a2d18'),
  'japa-pdf-sashimi': visual('#ff6a3d', '#260c0a', '#a1271d'),
  'japa-pdf-set-sashimi': visual('#ef5340', '#290a09', '#861d18'),
  'japa-pdf-combo-sushi': visual('#f16d3c', '#2a0b08', '#8f2518'),
  'japa-pdf-bowl': visual('#e9a43d', '#2c1008', '#7c3218'),
  'japa-pdf-cuon-chien': visual('#f39a42', '#301108', '#84321a'),
  'japa-pdf-cuon-inside': visual('#ee6241', '#280b09', '#8c2119'),
  'japa-pdf-gunkan': visual('#f35d45', '#280a09', '#8b1f1a'),
  'japa-pdf-nigiri': visual('#ff7549', '#2a0c09', '#9a2b1c'),
  'japa-pdf-maki': visual('#ed7045', '#2a0d09', '#81301c'),
  'japa-pdf-nuong-tai-ban': visual('#ff9b48', '#301008', '#8b3619'),
  'japa-pdf-mon-nhau': visual('#ee7b42', '#2d0e08', '#812718'),
  'japa-pdf-xien-nuong': visual('#f49a40', '#321208', '#8b3818'),
  'japa-pdf-salad': visual('#dba43c', '#2a1308', '#68401a'),
  'japa-pdf-my-com': visual('#f28a41', '#301108', '#85351a'),
  'japa-pdf-trang-mieng': visual('#e9a34c', '#2b130a', '#70411f'),
  'japa-pdf-cocktail': visual('#ff6752', '#2b0a10', '#8a2033'),
  'japa-pdf-mocktail': visual('#ef5b55', '#260b12', '#72243b'),
  'japa-pdf-tra-soda': visual('#e97d46', '#28100c', '#77351f'),
  'japa-pdf-nuoc-lon': visual('#e89b42', '#2c1208', '#71401b'),
  'japa-pdf-wine': visual('#d46a4b', '#240b0c', '#642222'),
  'japa-pdf-sake': visual('#e2874c', '#281009', '#6f311d'),
  'japa-pdf-bia': visual('#f1a33f', '#2e1407', '#794719'),
}

const fallbackVisual = visual('#ef6a43')

export function getMenuCategoryVisual(categoryId: string): MenuCategoryVisual {
  return categoryVisuals[categoryId] ?? fallbackVisual
}
