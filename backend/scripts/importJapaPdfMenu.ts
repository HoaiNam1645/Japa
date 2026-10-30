import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

type Variant = { labelVi: string; labelEn: string; price: number }
type DishInput = {
  code: string
  nameVi: string
  nameEn?: string
  price: number
  descriptionVi?: string
  descriptionEn?: string
  image?: string
  featured?: boolean
  available?: boolean
  variants?: Variant[]
}
type CategoryInput = {
  slug: string
  nameVi: string
  nameEn: string
  dishes: DishInput[]
}

const img = (name: string) => `/dishes/japa-pdf/${name}`
const d = (
  code: string,
  nameVi: string,
  nameEn: string,
  price: number,
  image?: string,
  descriptionVi?: string,
  descriptionEn?: string,
  extra: Partial<DishInput> = {},
): DishInput => ({ code, nameVi, nameEn, price, image, descriptionVi, descriptionEn, ...extra })

const categories: CategoryInput[] = [
  {
    slug: 'japa-pdf-khai-vi', nameVi: 'Khai vị', nameEn: 'Appetizers', dishes: [
      d('1', 'Cánh gà rán', 'Fried Chicken Wings', 69000, img('menu-3_3.webp')),
      d('2', 'Canh chua tôm', 'Sour Shrimp Soup', 30000, img('menu-3_4.webp')),
      d('3', 'Đậu nành Nhật luộc', 'Edamame', 40000, img('menu-3_2.webp')),
      d('4', 'Canh Miso', 'Miso Soup', 20000, img('menu-3_6.webp')),
      d('5', 'Bánh xếp Nhật', 'Dumplings', 45000, img('menu-3_5.webp')),
      d('6', 'Canh chua cá hồi', 'Sour Salmon Soup', 40000, img('menu-3_6.webp')),
      d('7', 'Sụn gà chiên mắm', 'Fried Chicken Cartilage', 79000, img('menu-3_19.webp')),
      d('8', 'Rong biển trứng cá chuồn', 'Seaweed With Tobiko', 40000, img('menu-3_18.webp')),
      d('9', 'Khoai chiên', 'French Fries', 40000),
      d('10', 'Tôm chiên xù', 'Shrimp Tempura', 110000),
      d('11A', 'Kim chi', 'Kimchi', 30000),
      d('11B', 'Há cảo tôm', 'Shrimp Dumplings', 79000, img('menu-3_5.webp')),
    ],
  },
  {
    slug: 'japa-pdf-sashimi', nameVi: 'Sashimi 6 miếng', nameEn: 'Sashimi 6 Pieces', dishes: [
      d('12', 'Sashimi cá hồi', 'Salmon Sashimi', 125000, img('menu-4_23.webp'), undefined, undefined, { featured: true }),
      d('13', 'Sò điệp Nhật', 'Japanese Scallop Sashimi', 149000, img('menu-4_8.webp')),
      d('14', 'Sashimi cá trích', 'Herring Sashimi', 125000, img('menu-4_4.webp')),
      d('15', 'Sashimi sò đỏ', 'Ark Shell Sashimi', 135000, img('menu-4_5.webp')),
      d('16', 'Sashimi hàu Nhật 2PCS', 'Japanese Oyster Sashimi 2PCS', 180000, img('menu-4_6.webp')),
      d('18', 'Sashimi bạch tuộc', 'Octopus Sashimi', 139000, img('menu-4_7.webp')),
      d('19', 'Sashimi cá ngừ', 'Tuna Sashimi', 120000, img('menu-4_3.webp')),
    ],
  },
  {
    slug: 'japa-pdf-set-sashimi', nameVi: 'Set Sashimi', nameEn: 'Sashimi Sets', dishes: [
      d('22', 'Set Sashimi 1', 'Sashimi Set 1', 249000, img('menu-5_5.webp'), 'Cá hồi, cá ngừ, cá trích', 'Salmon, tuna, herring'),
      d('20', 'Set Sashimi 2', 'Sashimi Set 2', 490000, img('menu-5_6.webp'), 'Cá hồi, cá trích, bụng cá hồi, salad rong biển', 'Salmon, herring, salmon belly, seaweed salad'),
      d('23', 'Set Sashimi 4', 'Sashimi Set 4', 0, img('menu-5_9.webp'), 'Cá hồi, cá ngừ, bụng cá hồi, cá trích, salad rong biển. PDF chưa ghi giá.', 'Salmon, tuna, salmon belly, herring and seaweed salad. Price is missing from the PDF.', { available: false }),
      d('24', 'Set Sashimi 5', 'Sashimi Set 5', 390000, img('menu-6_3.webp'), 'Cá hồi 3PCS, bụng cá hồi 3PCS, cá ngừ 3PCS, sò đỏ 3PCS', 'Salmon 3PCS, salmon belly 3PCS, tuna 3PCS, ark shell 3PCS'),
      d('25', 'Set Sashimi 6', 'Sashimi Set 6', 420000, img('menu-6_11.webp'), 'Cá hồi 3PCS, cá ngừ 3PCS, cá trích 3PCS, sò đỏ 3PCS, bạch tuộc 3PCS', 'Salmon 3PCS, tuna 3PCS, herring 3PCS, ark shell 3PCS, octopus 3PCS'),
      d('26', 'Set Sashimi 7', 'Sashimi Set 7', 290000, img('menu-6_10.webp'), 'Cá hồi 3PCS, bụng cá hồi 3PCS, cá ngừ 3PCS', 'Salmon 3PCS, salmon belly 3PCS, tuna 3PCS'),
    ],
  },
  {
    slug: 'japa-pdf-combo-sushi', nameVi: 'Combo Sushi', nameEn: 'Sushi Combos', dishes: [
      d('27', 'For Lovers 2 người', 'For Lovers - 2 People', 799000, img('menu-7_3.webp'), 'Salmon Tempura, I.O Japa Freestyle, I.O Salmon, Nigiri 6PCS, Sashimi cá hồi 3PCS', 'Salmon Tempura, I.O Japa Freestyle, I.O Salmon, Nigiri 6PCS, Salmon Sashimi 3PCS', { featured: true }),
      d('28', 'Combo 1', 'Combo 1', 295000, img('menu-7_4.webp'), 'Nigiri cá hồi 6PCS, Gunkan Tartar 4PCS', 'Salmon Nigiri 6PCS, Salmon Tartar Gunkan 4PCS'),
      d('29', 'Combo Tiger', 'Tiger Combo', 195000, img('menu-7_5.webp'), 'Cuộn tôm phủ cá hồi và sashimi cá hồi 3PCS', 'Salmon-topped shrimp roll and salmon sashimi 3PCS'),
    ],
  },
  {
    slug: 'japa-pdf-bowl', nameVi: 'JAPA Bowl', nameEn: 'JAPA Bowls', dishes: [
      d('30', 'Bowl Salmon', 'Salmon Bowl', 220000, img('menu-8_4.webp'), 'Cá hồi trộn bơ', 'Salmon with avocado', { featured: true }),
      d('31', 'Natsu Bowl', 'Natsu Bowl', 250000, img('menu-8_3.webp'), 'Lươn nướng, cá hồi, cá ngừ, bơ', 'Grilled eel, salmon, tuna and avocado'),
      d('32', 'Aki Bowl', 'Aki Bowl', 250000, img('menu-8_15.webp'), 'Lươn nướng, cá ngừ, cá hồi khò lửa', 'Grilled eel, tuna and seared salmon'),
      d('33', 'Haru Bowl', 'Haru Bowl', 220000, img('menu-8_5.webp'), 'Cá hồi, lươn, sò điệp', 'Salmon, eel and scallop'),
      d('34', 'Bowl Samurai', 'Samurai Bowl', 120000, img('menu-8_32.webp'), 'Cá ngừ, thịt bò, trứng cuộn', 'Tuna, beef and rolled egg'),
      d('35', 'Bowl Tuna/Cá ngừ', 'Tuna Bowl', 150000, img('menu-8_31.webp'), 'Cá ngừ khò tái', 'Seared tuna'),
    ],
  },
  {
    slug: 'japa-pdf-cuon-chien', nameVi: 'Cuộn chiên Tempura', nameEn: 'Tempura Fried Rolls', dishes: [
      d('36', 'Cuộn chiên cá ngừ 5PCS', 'Fried Tuna Roll 5PCS', 80000),
      d('37', 'Cuộn chiên đặc biệt 5PCS', 'Special Fried Roll 5PCS', 110000, img('menu-8_24.webp')),
      d('38A', 'Cuộn chiên cá hồi 5PCS', 'Fried Salmon Roll 5PCS', 90000),
      d('39A', 'Cuộn chiên tôm 5PCS', 'Fried Shrimp Roll 5PCS', 90000),
    ],
  },
  {
    slug: 'japa-pdf-cuon-inside', nameVi: 'Cuộn Inside', nameEn: 'Inside Rolls', dishes: [
      d('38B', 'Cuộn JAPA đặc biệt', 'JAPA Special Roll', 190000, img('menu-9_21.webp'), undefined, 'I.O Japa Freestyle', { featured: true }),
      d('39B', 'California', 'California Roll', 99000, img('menu-9_6.webp'), 'Cuộn thanh cua và bơ', 'Crab stick and avocado roll'),
      d('40', 'JAPA Kings', 'JAPA Kings', 145000, img('menu-9_12.webp'), 'Cuộn tôm chiên và bơ', 'Fried shrimp and avocado roll'),
      d('41', 'Cuộn cá ngừ', 'Tuna Spicy Roll', 110000, img('menu-9_9.webp')),
      d('42', 'Cuộn Crispy Tiger', 'Crispy Tiger Roll', 149000, img('menu-9_8.webp'), 'Cuộn phủ tôm cá hồi khò lửa', 'Shrimp roll topped with seared salmon'),
      d('43', 'Cuộn cá hồi', 'Alaska Roll', 129000, img('menu-9_6.webp')),
      d('44', 'Cuộn phủ lươn', 'Anago Roll', 175000, img('menu-9_7.webp')),
    ],
  },
  {
    slug: 'japa-pdf-gunkan', nameVi: 'Gunkan', nameEn: 'Gunkan', dishes: [
      d('45', 'Set Tartar', 'Tartar Set', 120000, img('menu-10_5.webp')),
      d('46', 'Gunkan cá hồi trộn', 'Spicy Salmon Gunkan', 45000, img('menu-10_14.webp')),
      d('47', 'Gunkan cá ngừ trộn', 'Spicy Bluefin Tuna Gunkan', 39000, img('menu-10_15.webp')),
      d('48', 'Gunkan trứng cá chuồn', 'Tobiko Gunkan', 65000, img('menu-10_16.webp')),
      d('49', 'Gunkan rong biển', 'Seaweed Gunkan', 35000, img('menu-10_17.webp')),
      d('50', 'Gunkan Aburi cá ngừ', 'Aburi Tuna Gunkan', 75000, img('menu-10_7.webp')),
      d('51', 'Gunkan Aburi cá hồi', 'Aburi Salmon Gunkan', 75000, img('menu-10_8.webp')),
      d('52', 'Set Gunkan Aburi', 'Aburi Gunkan Set', 129000, img('menu-10_6.webp')),
    ],
  },
  {
    slug: 'japa-pdf-nigiri', nameVi: 'Nigiri', nameEn: 'Nigiri', dishes: [
      d('53', 'Nigiri lươn', 'Unagi Nigiri', 45000, img('menu-11_8.webp')),
      d('54', 'Tamago trứng Nhật', 'Tamago Nigiri', 35000, img('menu-11_19.webp')),
      d('55', 'Nigiri cá hồi', 'Salmon Nigiri', 39000, img('menu-11_1.webp')),
      d('56', 'Nigiri cá ngừ', 'Tuna Nigiri', 39000, img('menu-11_4.webp')),
      d('57', 'Cá trích ép trứng', 'Herring Roe Nigiri', 39000, img('menu-11_5.webp')),
      d('58', 'Nigiri tôm', 'Ebi Nigiri', 45000, img('menu-11_9.webp')),
      d('59', 'Nigiri sò điệp Nhật', 'Japanese Scallop Nigiri', 89000, img('menu-11_6.webp')),
      d('60', 'Nigiri cá hồi khò', 'Aburi Salmon Nigiri', 49000, img('menu-11_10.webp')),
      d('61', 'Nigiri bạch tuộc', 'Octopus Nigiri', 45000, img('menu-11_7.webp')),
    ],
  },
  {
    slug: 'japa-pdf-maki', nameVi: 'Maki', nameEn: 'Maki', dishes: [
      d('62', 'Cá ngừ Maki', 'Tuna Maki', 49000, img('menu-12_4.webp')),
      d('63', 'Bơ Maki', 'Avocado Maki', 39000, img('menu-12_8.webp')),
      d('64', 'Tôm Maki', 'Ebi Maki', 55000, img('menu-12_6.webp')),
      d('65', 'Tamago trứng Nhật', 'Tamago Maki', 39000, img('menu-12_15.webp')),
      d('66', 'Cá hồi Maki', 'Salmon Maki', 49000, img('menu-12_5.webp')),
      d('67', 'Thịt cua Maki', 'Surimi Maki', 45000, img('menu-12_7.webp')),
    ],
  },
  {
    slug: 'japa-pdf-wagyu', nameVi: 'Wagyu A5', nameEn: 'Wagyu A5', dishes: [
      d('90', 'Wagyu A5 Steak 200gr', 'Wagyu A5 Steak 200g', 890000, img('new/wagyu-a5-steak-v2.webp'), 'Thăn lưng thượng hạng, nổi bật với vân mỡ cẩm thạch tuyệt đẹp, kết cấu mềm tan cùng vị béo ngọt đậm đà.', 'Premium striploin with exquisite marbling, a melt-in-your-mouth texture and a rich, naturally buttery flavor.', { featured: true }),
      d('91', 'Sườn rút xương Wagyu A5 150g', 'A5 Boneless Wagyu Short Ribs 150g', 750000, img('new/wagyu-a5-short-ribs-v2.webp'), 'Thịt sườn bò Wagyu Nhật A5 không xương, thơm béo tự nhiên và mềm mọng.', 'Japanese A5 boneless Wagyu rib cap with natural richness and a tender, juicy texture.'),
    ],
  },
  {
    slug: 'japa-pdf-nuong-tai-ban', nameVi: 'Nướng tại bàn', nameEn: 'Tabletop BBQ', dishes: [
      d('95', 'Combo 2 người', 'BBQ Combo for Two', 345000, img('new/combo-nuong-2-nguoi.webp'), 'Ba chỉ heo nướng 150g, ba chỉ bò nướng 150g, tôm sú, xúc xích Đức', 'Grilled pork belly 150g, grilled beef belly 150g, black tiger shrimp and German sausage', { featured: true }),
      d('96', 'Combo nướng Hoàng Gia 4PAX', 'Royal BBQ Combo 4PAX', 590000, img('new/combo-nuong-hoang-gia.webp'), 'Bò Aukobe 150g, ba chỉ heo 150g, dẻ sườn bò 120g, tôm sú 120g', 'Aukobe beef 150g, pork belly 150g, beef rib fingers 120g and black tiger shrimp 120g'),
      d('97', 'Ba chỉ heo', 'Pork Belly', 99000, img('new/ba-chi-heo.webp')),
      d('98', 'Nọng má heo', 'Pork Jowl', 110000, img('new/nong-ma-heo.webp')),
      d('99', 'Dẻ sườn bò Mỹ', 'American Beef Short Ribs', 145000, img('new/de-suon-bo-my.webp')),
      d('100', 'Ba chỉ bò Mỹ', 'US Beef Belly', 120000, img('new/ba-chi-bo-my.webp')),
    ],
  },
  {
    slug: 'japa-pdf-lau', nameVi: 'Món lẩu', nameEn: 'Hotpot', dishes: [
      d('110', 'Lẩu cá hồi', 'Salmon Hotpot', 450000, img('new/lau-ca-hoi.webp'), 'Cá hồi sashimi, đầu cá hồi, rau, đậu hũ, bún', 'Salmon sashimi, salmon head, vegetables, tofu and vermicelli', { featured: true }),
      d('111', 'Lẩu bò', 'Beef Hotpot', 350000, img('new/lau-bo.webp'), 'Thịt bò, xương bò, mì udon, rau, nước lẩu', 'Beef, beef bones, udon noodles, vegetables and hotpot broth'),
      d('112', 'Lẩu hải sản', 'Seafood Hotpot', 390000, img('new/lau-hai-san.webp'), 'Cá hồi, mực, tôm, rau, cá viên', 'Salmon, squid, shrimp, vegetables and fish balls'),
      d('112A', 'Lá rong biển', 'Seaweed Sheet', 20000, img('new/la-rong-bien.webp')),
      d('112B', 'Kim chi', 'Kimchi', 25000, img('new/kim-chi.webp')),
      d('112C', 'Rau cải', 'Mustard Greens', 20000, img('new/rau-cai.webp')),
    ],
  },
  {
    slug: 'japa-pdf-mon-nhau', nameVi: 'Món nhậu kiểu Nhật', nameEn: 'Japanese-Style Drinking Snacks', dishes: [
      d('115', 'Lươn nướng', 'Grilled Eel Kabayaki', 190000, img('new/luon-nuong.webp')),
      d('116', 'Cá thu đao Nhật nướng', 'Grilled Salted Pacific Saury', 95000, img('new/ca-thu-dao-nuong.webp')),
      d('117', 'Lườn ngỗng nướng', 'Grilled Goose Breast', 120000, img('new/luon-ngong-nuong.webp')),
      d('118', 'Đầu cá hồi nướng', 'Grilled Salmon Head', 90000, img('new/dau-ca-hoi-nuong.webp')),
      d('119', 'Hàu nướng phô mai 2PCS', 'Grilled Oysters with Cheese 2PCS', 90000, img('new/hau-nuong-pho-mai.webp')),
    ],
  },
  {
    slug: 'japa-pdf-xien-nuong', nameVi: 'Xiên nướng', nameEn: 'Grilled Skewers', dishes: [
      d('84', 'Combo xiên nướng', 'Grilled Skewer Combo', 120000, img('menu-16_4.webp'), 'Xiên bò, xiên heo, xúc xích Đức, cà tím', 'Beef skewer, pork skewer, German sausage and eggplant'),
      d('85', 'Tôm sú xiên nướng', 'Grilled Tiger Prawns', 120000, img('menu-16_32.webp')),
      d('86', 'Xiên heo', 'Grilled Pork Skewers', 29000, img('menu-16_10.webp')),
      d('87', 'Đùi gà xiên nướng', 'Grilled Chicken Thigh Skewers', 29000, img('menu-16_9.webp')),
      d('88', 'Xiên mực', 'Grilled Squid Skewers', 40000, img('menu-16_7.webp')),
      d('89', 'Xiên bò', 'Grilled Beef Skewers', 39000),
      d('90', 'Cà tím nướng', 'Grilled Eggplant', 27000),
      d('91', 'Bò cuốn nấm kiểu Nhật 3PCS', 'Japanese-Style Beef & Mushroom Rolls 3PCS', 75000, img('menu-16_6.webp')),
      d('92', 'Sò điệp xiên', 'Scallop Skewers', 40000, img('menu-16_8.webp')),
      d('93', 'Xúc xích Đức nướng', 'Grilled German Sausage', 75000, img('menu-16_29.webp')),
      d('94', 'Bò cuốn măng tây 3PCS', 'Asparagus Beef Rolls 3PCS', 60000, img('menu-16_12.webp')),
    ],
  },
  {
    slug: 'japa-pdf-salad', nameVi: 'Salad', nameEn: 'Salads', dishes: [
      d('95', 'Salad trộn cá hồi', 'Salmon Salad', 110000, img('menu-17_5.webp')),
      d('96', 'Salad gà sốt Teriyaki', 'Teriyaki Chicken Salad', 99000),
      d('97', 'Salad trộn cá ngừ', 'Tuna Salad', 110000, img('menu-17_6.webp')),
      d('98', 'Salad da cá chiên giòn', 'Crispy Fish Skin Salad', 120000, img('menu-17_4.webp')),
    ],
  },
  {
    slug: 'japa-pdf-my-com', nameVi: 'Mỳ - Cơm', nameEn: 'Noodles & Rice', dishes: [
      d('100.1', 'Mỳ Udon Soup', 'Udon Noodle Soup', 99000, img('menu-18_26.webp')),
      d('100.2', 'Mỳ Ramen Soup', 'Ramen Noodle Soup', 99000, img('menu-18_26.webp')),
      d('100.3', 'Mỳ Udon xào bò', 'Beef Stir-Fried Udon Noodles', 119000),
      d('100.4', 'Mỳ Udon xào hải sản', 'Seafood Stir-Fried Udon', 119000),
      d('101.2', 'Cơm rang hải sản', 'Seafood Fried Rice', 129000, img('menu-18_12.webp')),
      d('102', 'Cơm cá hồi sốt Teriyaki', 'Salmon Teriyaki Rice', 139000, img('menu-18_19.webp')),
      d('103', 'Cơm gà sốt Teriyaki', 'Teriyaki Chicken Rice', 99000, img('menu-18_20.webp')),
      d('104', 'Cơm bò xào kiểu Nhật', 'Japanese Stir-Fried Beef with Rice', 110000),
      d('105', 'Cơm lươn nướng', 'Grilled Eel with Rice', 220000, img('menu-18_25.webp')),
    ],
  },
  {
    slug: 'japa-pdf-trang-mieng', nameVi: 'Món tráng miệng', nameEn: 'Desserts', dishes: [
      d('141', 'Kem chiên', 'Fried Ice Cream', 39000, img('menu-19_8.webp')),
      d('142', 'Chuối chiên', 'Fried Bananas', 35000, img('menu-19_7.webp')),
      d('143', 'Dứa chiên', 'Fried Pineapple', 35000, img('menu-19_9.webp')),
      d('144', 'Trái cây', 'Fruit', 79000, img('menu-19_10.webp')),
    ],
  },
  {
    slug: 'japa-pdf-cocktail', nameVi: 'Signature Cocktail', nameEn: 'Signature Cocktails', dishes: [
      d('106', 'Aviation', 'Aviation', 99000, img('menu-20_8.webp'), 'Gin, violet, maraschino, chanh', 'Gin, violet, maraschino and lime'),
      d('107', 'JAPA Sunset', 'JAPA Sunset', 89000, img('menu-20_7.webp'), 'Rum, Malibu, dứa, chanh, grenadine', 'Rum, Malibu, pineapple, lime and grenadine'),
      d('108', 'Rosa Fuego', 'Rosa Fuego', 79000, img('menu-20_6.webp'), 'Tequila, bưởi, chanh', 'Tequila, grapefruit and lime'),
    ],
  },
  {
    slug: 'japa-pdf-mocktail', nameVi: 'Mocktail', nameEn: 'Mocktails', dishes: [
      d('109', 'Ginger Mojito', 'Ginger Mojito', 35000, img('menu-20_16.webp'), 'Gừng, bạc hà, chanh, soda', 'Ginger, mint, lime and soda'),
      d('110', 'Blue Tropical', 'Blue Tropical', 35000, img('menu-20_11.webp'), 'Cam, dứa, chanh, dừa, blue curacao', 'Orange, pineapple, lime, coconut and blue curacao'),
      d('111', 'Salted Plum Lime', 'Salted Plum Lime', 35000, img('menu-20_13.webp'), 'Chanh, mận muối', 'Lime and salted plum'),
      d('112', 'JAPA Kyoto', 'JAPA Kyoto', 35000, img('menu-20_15.webp'), 'Cam, dứa, grenadine', 'Orange, pineapple and grenadine'),
      d('113', 'JAPA Garden', 'JAPA Garden', 35000, img('menu-20_18.webp'), 'Cam, chanh, táo xanh, bạc hà', 'Orange, lime, green apple and mint'),
    ],
  },
  {
    slug: 'japa-pdf-tra-soda', nameVi: 'Trà & Soda', nameEn: 'Tea & Soda', dishes: [
      d('114', 'Trà thảo mộc', 'Herbal Tea', 35000, img('menu-21_11.webp')),
      d('115', 'Green Mint', 'Green Mint', 30000, img('menu-21_21.webp')),
      d('116', 'Mango Blue', 'Mango Blue', 30000, img('menu-21_22.webp')),
      d('117', 'Grapefruit', 'Grapefruit Soda', 30000, img('menu-21_20.webp')),
    ],
  },
  {
    slug: 'japa-pdf-nuoc-lon', nameVi: 'Nước lon', nameEn: 'Soft Drinks', dishes: [
      d('118', 'Red Bull', 'Red Bull', 25000),
      d('119', 'Coca-Cola', 'Coca-Cola', 20000),
      d('120', 'Coca-Cola Light', 'Coca-Cola Light', 20000),
      d('121', 'Nước suối', 'Mineral Water', 20000, img('menu-21_17.webp')),
      d('122', 'Aquarius', 'Aquarius', 20000, img('menu-21_16.webp')),
      d('123', 'Sprite', 'Sprite', 20000, img('menu-21_14.webp')),
      d('124', 'Soda Schweppes', 'Schweppes Soda', 25000),
    ],
  },
  {
    slug: 'japa-pdf-wine', nameVi: 'Wine & Sparkling', nameEn: 'Wine & Sparkling', dishes: [
      d('125', 'Veuve Ambal Méthode Traditionnelle', 'Veuve Ambal Méthode Traditionnelle', 759000, undefined, 'Sparkling - chai 750ml', 'Sparkling - 750ml bottle'),
      d('126', 'Freixenet Italian Rosé', 'Freixenet Italian Rosé', 890000, undefined, 'Sparkling - chai 750ml', 'Sparkling - 750ml bottle'),
      d('127', 'Urlar Gladstone Brut', 'Urlar Gladstone Brut', 1200000, undefined, 'Sparkling - chai 750ml', 'Sparkling - 750ml bottle'),
      d('128', 'Louis Latour Ardèche Chardonnay', 'Louis Latour Ardèche Chardonnay', 799000, undefined, 'Vang trắng - chai 750ml', 'White wine - 750ml bottle'),
      d('129', 'Château Lamothe Castéra', 'Château Lamothe Castéra', 149000, undefined, 'Vang đỏ', 'Red wine', { variants: [
        { labelVi: 'Ly', labelEn: 'Glass', price: 149000 },
        { labelVi: 'Chai 750ml', labelEn: '750ml Bottle', price: 690000 },
      ] }),
      d('130', 'Talò Negroamaro', 'Talò Negroamaro', 1150000, undefined, 'Vang đỏ - chai 750ml', 'Red wine - 750ml bottle'),
    ],
  },
  {
    slug: 'japa-pdf-sake', nameVi: 'Sake', nameEn: 'Sake', dishes: [
      d('131', 'Nihonsakari', 'Nihonsakari', 270000, undefined, undefined, undefined, { variants: [
        { labelVi: 'Hũ 240ml', labelEn: '240ml Carafe', price: 270000 },
        { labelVi: 'Chai 1.8L', labelEn: '1.8L Bottle', price: 1200000 },
      ] }),
      d('132', 'Sake Deluxe Sawanotsuru', 'Sake Deluxe Sawanotsuru', 260000, undefined, undefined, undefined, { variants: [
        { labelVi: 'Hũ 240ml', labelEn: '240ml Carafe', price: 260000 },
        { labelVi: 'Chai 720ml', labelEn: '720ml Bottle', price: 890000 },
      ] }),
      d('133', 'Hokkan Sake', 'Hokkan Sake', 250000, undefined, 'Chai 300ml', '300ml bottle'),
    ],
  },
  {
    slug: 'japa-pdf-bia', nameVi: 'Bia & Soju', nameEn: 'Beer & Soju', dishes: [
      d('134', 'Tháp bia', 'Beer Tower', 390000, img('menu-23_9.webp')),
      d('135', 'Bia tươi', 'Draft Beer', 42000),
      d('136', 'Tiger', 'Tiger Beer', 29000, img('menu-23_10.webp')),
      d('137', 'Heineken', 'Heineken', 32000, img('menu-23_13.webp')),
      d('138', 'Sapporo', 'Sapporo', 32000, img('menu-23_25.webp')),
      d('139', 'Asahi', 'Asahi', 55000, img('menu-23_11.webp')),
      d('140', 'Rượu Soju Hàn', 'Korean Soju', 110000, img('menu-23_14.webp'), 'Nho, dâu hoặc truyền thống', 'Grape, strawberry or original'),
    ],
  },
]

async function main() {
  const totalInput = categories.reduce((sum, category) => sum + category.dishes.length, 0)
  if (totalInput !== 150) throw new Error(`Expected 150 menu entries, received ${totalInput}`)
  if (process.argv.includes('--dry-run')) {
    console.log(JSON.stringify({ categories: categories.length, dishes: totalInput }))
    return
  }

  await prisma.$transaction(async tx => {
    const archive = await tx.category.upsert({
      where: { slug: 'archive-before-japa-pdf-20261026' },
      create: {
        slug: 'archive-before-japa-pdf-20261026',
        nameVi: 'Lưu trữ menu cũ trước 26/10/2026',
        nameEn: 'Archived menu before 26 Oct 2026',
        displayOrder: 9999,
        isActive: false,
      },
      update: { isActive: false, displayOrder: 9999 },
    })

    const oldDishes = await tx.dish.findMany({
      where: { category: { slug: { not: archive.slug } } },
      select: { id: true, _count: { select: { orderItems: true } } },
    })
    const oldDishIds = oldDishes.map(dish => dish.id)
    if (oldDishIds.length > 0) await tx.cartItem.deleteMany({ where: { dishId: { in: oldDishIds } } })

    const referencedIds = oldDishes.filter(dish => dish._count.orderItems > 0).map(dish => dish.id)
    const removableIds = oldDishes.filter(dish => dish._count.orderItems === 0).map(dish => dish.id)
    if (referencedIds.length > 0) {
      await tx.dish.updateMany({
        where: { id: { in: referencedIds } },
        data: { categoryId: archive.id, isAvailable: false, isFeatured: false },
      })
    }
    if (removableIds.length > 0) await tx.dish.deleteMany({ where: { id: { in: removableIds } } })

    await tx.category.deleteMany({ where: { id: { not: archive.id }, dishes: { none: {} } } })

    for (const [categoryIndex, category] of categories.entries()) {
      const createdCategory = await tx.category.create({
        data: {
          slug: category.slug,
          nameVi: category.nameVi,
          nameEn: category.nameEn,
          displayOrder: categoryIndex + 1,
          isActive: true,
        },
      })

      for (const [dishIndex, dish] of category.dishes.entries()) {
        const slugCode = dish.code.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        const createdDish = await tx.dish.create({
          data: {
            categoryId: createdCategory.id,
            slug: `${category.slug}-${slugCode}-${dishIndex + 1}`,
            nameVi: dish.nameVi,
            nameEn: dish.nameEn ?? null,
            descriptionVi: dish.descriptionVi ?? null,
            descriptionEn: dish.descriptionEn ?? null,
            price: dish.price,
            currency: 'VND',
            imageUrl: dish.image ?? null,
            isAvailable: dish.available ?? true,
            isFeatured: dish.featured ?? false,
            spicyLevel: 0,
            displayOrder: dishIndex + 1,
          },
        })

        if (dish.variants?.length) {
          await tx.dishOption.create({
            data: {
              dishId: createdDish.id,
              nameVi: 'Dung tích',
              nameEn: 'Serving size',
              type: 'single',
              isRequired: true,
              displayOrder: 1,
              values: {
                create: dish.variants.map((variant, variantIndex) => ({
                  labelVi: variant.labelVi,
                  labelEn: variant.labelEn,
                  priceDelta: variant.price - dish.price,
                  displayOrder: variantIndex + 1,
                  isActive: true,
                })),
              },
            },
          })
        }
      }
    }

    await tx.storeSettings.update({ where: { id: 1 }, data: { defaultCurrency: 'VND' } })
  }, { timeout: 120000 })

  const [activeCategories, availableDishes, hiddenDishes] = await Promise.all([
    prisma.category.count({ where: { slug: { startsWith: 'japa-pdf-' }, isActive: true } }),
    prisma.dish.count({ where: { category: { slug: { startsWith: 'japa-pdf-' } }, isAvailable: true } }),
    prisma.dish.count({ where: { category: { slug: { startsWith: 'japa-pdf-' } }, isAvailable: false } }),
  ])
  console.log(JSON.stringify({ activeCategories, availableDishes, hiddenDishes, total: availableDishes + hiddenDishes }))
}

main()
  .catch(error => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => prisma.$disconnect())
