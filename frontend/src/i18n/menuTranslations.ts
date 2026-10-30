import type { Locale } from './dictionary'

type Localized = Partial<Record<Locale, string>>
type Entry = { name: Localized; description?: Localized }

const data: {
  categories: Record<string, Entry>
  dishes: Record<string, Entry>
  options: Record<string, Entry>
  optionValues: Record<string, Entry>
} = {
  "categories": {
    "japa-pdf-wagyu": {
      "name": {
        "vi": "Wagyu A5",
        "de": "Wagyu A5",
        "en": "Wagyu A5",
        "ru": "Wagyu A5",
        "zh": "A5 和牛",
        "ja": "A5和牛"
      }
    },
    "legacy-1-vorspeisen": {
      "name": {
        "en": "Appetizers",
        "ru": "Закуски",
        "zh": "开胃菜",
        "ja": "前菜"
      }
    },
    "legacy-2-suppen": {
      "name": {
        "en": "Soups",
        "ru": "Супы",
        "zh": "汤类",
        "ja": "スープ"
      }
    },
    "legacy-3-salate": {
      "name": {
        "en": "Salads",
        "ru": "Салаты",
        "zh": "沙拉",
        "ja": "サラダ"
      }
    },
    "legacy-4-hauptgerichte": {
      "name": {
        "en": "main courses",
        "ru": "основные блюда",
        "zh": "主菜",
        "ja": "メインコース"
      }
    },
    "legacy-5-wok-gerichte": {
      "name": {
        "en": "Wok dishes",
        "ru": "Блюда вок",
        "zh": "炒锅菜肴",
        "ja": "中華鍋料理"
      }
    },
    "legacy-6-reis-nudeln": {
      "name": {
        "en": "Rice & noodles",
        "ru": "Рис и лапша",
        "zh": "米饭和面条",
        "ja": "米類・麺類"
      }
    },
    "legacy-8-desserts": {
      "name": {
        "en": "Desserts",
        "ru": "Десерты",
        "zh": "甜点",
        "ja": "デザート"
      }
    },
    "vorspeisen": {
      "name": {
        "en": "Appetizers",
        "ru": "Закуски",
        "zh": "开胃菜",
        "ja": "前菜"
      }
    },
    "suppen": {
      "name": {
        "en": "Soups",
        "ru": "Супы",
        "zh": "汤类",
        "ja": "スープ"
      }
    },
    "salate": {
      "name": {
        "en": "Salads",
        "ru": "Салаты",
        "zh": "沙拉",
        "ja": "サラダ"
      }
    },
    "hauptgerichte": {
      "name": {
        "en": "main courses",
        "ru": "основные блюда",
        "zh": "主菜",
        "ja": "メインコース"
      }
    }
  },
  "dishes": {
    "japa-pdf-wagyu-90": {
      "name": {
        "vi": "Wagyu A5 Steak 200gr",
        "de": "Wagyu-A5-Steak 200 g",
        "en": "Wagyu A5 Steak 200g",
        "ru": "Стейк Wagyu A5 200 г",
        "zh": "A5 和牛排 200克",
        "ja": "A5和牛ステーキ 200g"
      },
      "description": {
        "vi": "Thăn lưng thượng hạng, nổi bật với vân mỡ cẩm thạch tuyệt đẹp, kết cấu mềm tan cùng vị béo ngọt đậm đà.",
        "de": "Erstklassiges Roastbeef mit feiner Marmorierung, zartschmelzender Textur und einem vollmundig-buttrigen Geschmack.",
        "en": "Premium striploin with exquisite marbling, a melt-in-your-mouth texture and a rich, naturally buttery flavor.",
        "ru": "Премиальная поясничная часть с изысканной мраморностью, тающей текстурой и насыщенным сливочным вкусом.",
        "zh": "精选上等西冷，拥有细腻的大理石纹脂肪，入口即化，肉香浓郁并带有天然甘甜油脂风味。",
        "ja": "美しい霜降りが際立つ上質なサーロイン。とろける食感と、濃厚な旨み、上品な脂の甘みをお楽しみいただけます。"
      }
    },
    "japa-pdf-wagyu-91": {
      "name": {
        "vi": "Sườn rút xương Wagyu A5 150g",
        "de": "Wagyu-A5-Short-Ribs ohne Knochen 150 g",
        "en": "A5 Boneless Wagyu Short Ribs 150g",
        "ru": "Бескостные рёбра Wagyu A5 150 г",
        "zh": "A5 无骨和牛肋条 150克",
        "ja": "A5和牛骨なしカルビ 150g"
      },
      "description": {
        "vi": "Thịt sườn bò Wagyu Nhật A5 không xương, thơm béo tự nhiên và mềm mọng.",
        "de": "Japanische Wagyu-A5-Rippchen ohne Knochen – besonders zart, saftig und von Natur aus aromatisch.",
        "en": "Japanese A5 boneless Wagyu rib cap with natural richness and a tender, juicy texture.",
        "ru": "Японские бескостные рёбра Wagyu A5 с естественно насыщенным вкусом, нежной и сочной текстурой.",
        "zh": "日本 A5 无骨和牛肋条，脂香自然浓郁，肉质柔嫩多汁。",
        "ja": "自然なコクと脂の甘みを持つ、柔らかくジューシーな日本産A5和牛の骨なしカルビです。"
      }
    },
    "legacy-24-thai-curry": {
      "name": {
        "en": "Thai curry",
        "ru": "Тайское карри",
        "zh": "泰式咖喱",
        "ja": "タイカレー"
      },
      "description": {
        "en": "Vegetables, chili, salad, lemongrass - with rice",
        "ru": "Овощи, перец чили, салат, лемонграсс - с рисом",
        "zh": "蔬菜、辣椒、沙拉、柠檬草 - 配米饭",
        "ja": "野菜、チリ、サラダ、レモングラス - ライス付き"
      }
    },
    "legacy-32-kinder-huehnchen": {
      "name": {
        "en": "Breaded chicken breast fillet",
        "ru": "Филе куриной грудки в панировке",
        "zh": "裹面包屑的鸡胸肉片",
        "ja": "パン粉をまぶした鶏胸肉フィレ"
      }
    },
    "legacy-34-chuoi-chien": {
      "name": {
        "en": "Chuối Chiên",
        "ru": "Chuối Chiên",
        "zh": "Chuối Chiên",
        "ja": "Chuối Chiên"
      },
      "description": {
        "en": "Baked banana with honey and chocolate sauce",
        "ru": "Запеченный банан с медом и шоколадным соусом",
        "zh": "烤香蕉配蜂蜜和巧克力酱",
        "ja": "焼きバナナの蜂蜜とチョコレートソース添え"
      }
    },
    "wan-tan": {
      "name": {
        "en": "Crispy baked wontons",
        "ru": "Хрустящие запеченные вонтоны",
        "zh": "脆皮烤馄饨",
        "ja": "カリカリ焼きワンタン"
      },
      "description": {
        "en": "5 pcs. — Filled dumplings with sweet and sour sauce",
        "ru": "5 шт. — Пельмени с начинкой под кисло-сладким соусом",
        "zh": "5 件— 糖醋水饺",
        "ja": "5個— 甘酢あんかけの餃子"
      }
    },
    "gyoza": {
      "name": {
        "en": "Gyoza",
        "ru": "Гёза",
        "zh": "饺子",
        "ja": "餃子"
      },
      "description": {
        "en": "5 pcs. — Deep-fried dumplings with chicken and vegetable filling, served with sweet and sour dip",
        "ru": "5 шт. — Обжаренные во фритюре пельмени с курино-овощной начинкой, подаются с кисло-сладким соусом",
        "zh": "5 件— 鸡肉蔬菜馅炸饺子，配糖醋酱",
        "ja": "5個— 鶏肉と野菜の入った揚げ餃子、甘酢ディップ添え"
      }
    },
    "gyoza-veggie": {
      "name": {
        "en": "Gyoza Veggie",
        "ru": "Гёдза Вегги",
        "zh": "饺子素",
        "ja": "餃子ベジ"
      },
      "description": {
        "en": "5 pcs. — Vegetarian gyoza with vegetable filling",
        "ru": "5 шт. — Вегетарианская гёза с овощной начинкой",
        "zh": "5 件— 蔬菜馅的素食饺子",
        "ja": "5個— 野菜餡入りベジタリアン餃子"
      }
    },
    "mini-rollen": {
      "name": {
        "en": "Mini rolls",
        "ru": "Мини роллы",
        "zh": "迷你卷",
        "ja": "ミニロール"
      },
      "description": {
        "en": "7 pieces — tofu, carrots, bean sprouts, rice noodles (vegetarian)",
        "ru": "7 штук — тофу, морковь, ростки фасоли, рисовая лапша (вегетарианская)",
        "zh": "7块——豆腐、胡萝卜、豆芽、米粉（素）",
        "ja": "7個 - 豆腐、にんじん、もやし、ビーフン（ベジタリアン）"
      }
    },
    "nem-chay": {
      "name": {
        "en": "Nem Chay",
        "ru": "Nem Chay",
        "zh": "Nem Chay",
        "ja": "Nem Chay"
      },
      "description": {
        "en": "3 pcs. — Homemade Vietnamese spring rolls, filled with glass noodles, Chinese mushrooms, morels and carrots, served with sweet and sour dip (vegan filling)",
        "ru": "3 шт. — Домашние вьетнамские блинчики с начинкой, начиненные стеклянной лапшой, китайскими грибами, сморчками и морковью, подаются с кисло-сладким соусом (веганская начинка)",
        "zh": "3 件— 自制越南春卷，内馅为粉丝、香菇、羊肚菌和胡萝卜，搭配糖醋酱（纯素馅料）",
        "ja": "3個— 春巻き、中国キノコ、アミガサタケ、ニンジンを詰めた自家製ベトナム風春巻き、甘酸っぱいディップ添え（ビーガンフィリング）"
      }
    },
    "edamame": {
      "name": {
        "en": "Edamame",
        "ru": "Эдамаме",
        "zh": "毛豆",
        "ja": "枝豆"
      },
      "description": {
        "en": "Green beans with sea salt",
        "ru": "Зеленая фасоль с морской солью",
        "zh": "绿豆加海盐",
        "ja": "インゲンの海塩漬け"
      }
    },
    "pommes": {
      "name": {
        "en": "French fries",
        "ru": "Картошка фри",
        "zh": "炸薯条",
        "ja": "フライドポテト"
      },
      "description": {
        "en": "Crispy French fries",
        "ru": "Хрустящий картофель фри",
        "zh": "脆皮炸薯条",
        "ja": "サクサクのフライドポテト"
      }
    },
    "ha-cao": {
      "name": {
        "en": "Há Cảo",
        "ru": "Há Cảo",
        "zh": "Há Cảo",
        "ja": "Há Cảo"
      },
      "description": {
        "en": "Steamed dumplings with shrimp filling",
        "ru": "Вареные пельмени с начинкой из креветок",
        "zh": "虾饺",
        "ja": "海老入り蒸し餃子"
      }
    },
    "sommerrollen": {
      "name": {
        "en": "Summer rolls with salad",
        "ru": "Летние роллы с салатом",
        "zh": "夏季卷配沙拉",
        "ja": "夏巻き サラダ付き"
      },
      "description": {
        "en": "Rice noodles, roasted shallots, cucumber, rice paper with sweet and sour sauce",
        "ru": "Рисовая лапша, жареный лук-шалот, огурец, рисовая бумага, кисло-сладкий соус",
        "zh": "米粉、烤葱、黄瓜、糖醋宣纸",
        "ja": "ビーフン、ローストエシャロット、キュウリ、ライスペーパーの甘酢ソース添え"
      }
    },
    "gebratene-garnelen": {
      "name": {
        "en": "Fried shrimps",
        "ru": "Жареные креветки",
        "zh": "炸虾",
        "ja": "エビフライ"
      },
      "description": {
        "en": "2 pcs. — Green rice flakes, shrimps, sweet and sour sauce",
        "ru": "2 шт. — Зелёные рисовые хлопья, креветки, кисло-сладкий соус",
        "zh": "2 件— 青米片、虾、糖醋酱",
        "ja": "2個— グリーンライスフレーク、エビ、甘酢ソース"
      }
    },
    "vorspeise-platte": {
      "name": {
        "en": "Mixed starter platter",
        "ru": "Смешанное стартовое блюдо",
        "zh": "混合开胃拼盘",
        "ja": "ミックス前菜盛り合わせ"
      },
      "description": {
        "en": "A variation of our starters: 2 pcs. Summer rolls · 2 pcs. Nem Chay · 2 pcs. Fried shrimp · 5 pcs. Gyoza · 4 pcs. wontons",
        "ru": "Вариант нашей закуски: 2 шт. Летние роллы · 2 шт. Нэм Чай · 2 шт. Креветки жареные · 5 шт. Гёдза · 4 шт. Уонтоны",
        "zh": "我们的开胃菜的变体：2 件。夏季卷 · 2 件Nem Chay · 2 件炸虾·5只饺子·4个馄饨",
        "ja": "スターターのバリエーション: 2 個。夏巻き・2個ネムチャイ・2個エビフライ・5尾餃子・4個ワンタン"
      }
    },
    "peking-suppe": {
      "name": {
        "en": "Peking soup",
        "ru": "Пекинский суп",
        "zh": "北京汤",
        "ja": "北京スープ"
      },
      "description": {
        "en": "Sour-spicy",
        "ru": "кисло-острый",
        "zh": "酸辣",
        "ja": "酸っぱ辛い"
      }
    },
    "wantan-suppe": {
      "name": {
        "en": "Wonton soup",
        "ru": "Вонтонский суп",
        "zh": "馄饨汤",
        "ja": "ワンタンスープ"
      },
      "description": {
        "en": "4 pcs. — chicken, shrimp, zucchini, broccoli",
        "ru": "4 шт. — курица, креветки, кабачки, брокколи",
        "zh": "4 件— 鸡肉、虾、西葫芦、西兰花",
        "ja": "4個— 鶏肉、エビ、ズッキーニ、ブロッコリー"
      }
    },
    "tom-yum": {
      "name": {
        "en": "Tom Yum soup",
        "ru": "Суп Том Ям",
        "zh": "冬阴功汤",
        "ja": "トムヤムスープ"
      },
      "description": {
        "en": "Tom Yum, zucchini, broccoli, carrots, mushrooms",
        "ru": "Том Ям, кабачки, брокколи, морковь, грибы",
        "zh": "汤姆百胜、西葫芦、西兰花、胡萝卜、蘑菇",
        "ja": "トムヤムクン、ズッキーニ、ブロッコリー、ニンジン、マッシュルーム"
      }
    },
    "gemischter-salat": {
      "name": {
        "en": "Mixed salad",
        "ru": "Микс-салат",
        "zh": "混合沙拉",
        "ja": "ミックスサラダ"
      }
    },
    "tomatensalat": {
      "name": {
        "en": "Tomato salad",
        "ru": "Салат из помидоров",
        "zh": "番茄沙拉",
        "ja": "トマトサラダ"
      }
    },
    "haehnchen-salat": {
      "name": {
        "en": "Chicken salad",
        "ru": "Куриный салат",
        "zh": "鸡肉沙拉",
        "ja": "チキンサラダ"
      }
    },
    "garnelen-salat": {
      "name": {
        "en": "Shrimp salad",
        "ru": "Салат с креветками",
        "zh": "虾沙拉",
        "ja": "エビのサラダ"
      }
    },
    "pho": {
      "name": {
        "en": "Phở",
        "ru": "Phở",
        "zh": "Phở",
        "ja": "Phở"
      },
      "description": {
        "en": "Traditional 5-herb broth, flat rice noodle soup with fresh coriander, spring onions and bean sprouts",
        "ru": "Традиционный бульон из 5 трав, плоский суп с рисовой лапшой, свежим кориандром, зеленым луком и ростками фасоли.",
        "zh": "传统五味汤、新鲜香菜、葱和豆芽米线汤",
        "ja": "伝統的な五草スープ、新鮮なコリアンダー、ネギ、もやしが入った平打ちビーフンスープ"
      }
    },
    "pho-xao": {
      "name": {
        "en": "Phở Xào",
        "ru": "Phở Xào",
        "zh": "Phở Xào",
        "ja": "Phở Xào"
      },
      "description": {
        "en": "Fried flat rice noodles with vegetables",
        "ru": "Жареная плоская рисовая лапша с овощами",
        "zh": "蔬菜炒河粉",
        "ja": "野菜入り平打ちビーフン揚げ"
      }
    },
    "bun-nem-chay": {
      "name": {
        "en": "Bún Nem Chay",
        "ru": "Bún Nem Chay",
        "zh": "Bún Nem Chay",
        "ja": "Bún Nem Chay"
      },
      "description": {
        "en": "Deep-fried vegan spring rolls on warm rice noodles with wild herb salad, refined with coriander, roasted onions and crushed peanuts, served with soy sauce",
        "ru": "Обжаренные во фритюре веганские блинчики с начинкой на теплой рисовой лапше с салатом из диких трав, украшенные кориандром, жареным луком и дробленым арахисом, подаются с соевым соусом",
        "zh": "热米粉上的油炸纯素春卷，配以香菜、烤洋葱和碎花生精制而成的野生香草沙拉，佐以酱油",
        "ja": "温かいビーフンの上に揚げたビーガン春巻き、コリアンダー、ローストした玉ねぎ、砕いたピーナッツで仕上げたワイルドハーブサラダ、醤油添え"
      }
    },
    "bun-tofu": {
      "name": {
        "en": "Bún Tofu",
        "ru": "Bún Tofu",
        "zh": "Bún Tofu",
        "ja": "Bún Tofu"
      },
      "description": {
        "en": "Organic tofu fried in a wok on warm rice noodles with bean sprouts, carrots, wild herb salad, refined with coriander, roasted onions and crushed peanuts, served with soy sauce",
        "ru": "Органический тофу, обжаренный в воке на теплой рисовой лапше с ростками фасоли, морковью, салатом из диких трав, украшенный кориандром, жареным луком и дробленым арахисом, подается с соевым соусом",
        "zh": "有机豆腐在温热的米粉上炒锅，配上豆芽、胡萝卜、野菜沙拉，用香菜、烤洋葱和碎花生精制而成，佐以酱油",
        "ja": "有機豆腐を中華鍋で揚げ、もやし、にんじん、野生のハーブのサラダ、コリアンダー、ロースト玉ねぎ、砕いたピーナッツを添えた温かいビーフン、醤油添え"
      }
    },
    "thai-curry": {
      "name": {
        "en": "Thai curry",
        "ru": "Тайское карри",
        "zh": "泰式咖喱",
        "ja": "タイカレー"
      },
      "description": {
        "en": "With rice - vegetables, chili, salad, lemongrass",
        "ru": "С рисом – овощи, перец чили, салат, лемонграсс",
        "zh": "配米饭 - 蔬菜、辣椒、沙拉、柠檬草",
        "ja": "ライス付き - 野菜、チリ、サラダ、レモングラス"
      }
    },
    "kung-pao": {
      "name": {
        "en": "Kung Pao sauce",
        "ru": "Соус Кунг Пао",
        "zh": "宫保酱",
        "ja": "クンパオソース"
      },
      "description": {
        "en": "Green vegetables, rice",
        "ru": "Зеленые овощи, рис",
        "zh": "绿色蔬菜、米饭",
        "ja": "緑黄色野菜、お米"
      }
    },
    "suess-sauer-ananas": {
      "name": {
        "en": "Sweet and sour sauce with pineapple",
        "ru": "Кисло-сладкий соус с ананасом",
        "zh": "菠萝糖醋汁",
        "ja": "パイナップルの甘酸っぱいソース"
      },
      "description": {
        "en": "Green vegetables, rice",
        "ru": "Зеленые овощи, рис",
        "zh": "绿色蔬菜、米饭",
        "ja": "緑黄色野菜、お米"
      }
    },
    "mango-sosse": {
      "name": {
        "en": "Mango sauce",
        "ru": "Манго соус",
        "zh": "芒果酱",
        "ja": "マンゴーソース"
      },
      "description": {
        "en": "Green vegetables, rice",
        "ru": "Зеленые овощи, рис",
        "zh": "绿色蔬菜、米饭",
        "ja": "緑黄色野菜、お米"
      }
    },
    "erdnuss-sosse": {
      "name": {
        "en": "Peanut sauce",
        "ru": "Арахисовый соус",
        "zh": "花生酱",
        "ja": "ピーナッツソース"
      },
      "description": {
        "en": "Green vegetables, rice",
        "ru": "Зеленые овощи, рис",
        "zh": "绿色蔬菜、米饭",
        "ja": "緑黄色野菜、お米"
      }
    },
    "eier-reis": {
      "name": {
        "en": "Fried egg and rice dishes",
        "ru": "Блюда из жареных яиц и риса",
        "zh": "煎蛋和米饭",
        "ja": "目玉焼きとご飯もの"
      },
      "description": {
        "en": "Fried rice with egg",
        "ru": "Жареный рис с яйцом",
        "zh": "鸡蛋炒饭",
        "ja": "卵入りチャーハン"
      }
    },
    "nudel-gerichte": {
      "name": {
        "en": "Fried pasta dishes",
        "ru": "Блюда из жареной пасты",
        "zh": "炒面食类菜肴",
        "ja": "揚げパスタ料理"
      },
      "description": {
        "en": "Fried noodles with egg, bean sprouts and onions",
        "ru": "Жареная лапша с яйцом, ростками фасоли и луком",
        "zh": "鸡蛋豆芽洋葱炒面",
        "ja": "卵、もやし、玉ねぎ入り焼きそば"
      }
    },
    "yaki-udon": {
      "name": {
        "en": "Yaki udon",
        "ru": "Яки удон",
        "zh": "烧乌冬面",
        "ja": "焼きうどん"
      },
      "description": {
        "en": "With vegetables, carrots, bean sprouts, spring onions, peppers",
        "ru": "С овощами, морковью, ростками фасоли, зеленым луком, перцем",
        "zh": "配蔬菜、胡萝卜、豆芽、葱、辣椒",
        "ja": "野菜、にんじん、もやし、ねぎ、ピーマン入り"
      }
    },
    "pad-thai": {
      "name": {
        "en": "Pad Thai",
        "ru": "Пад Тай",
        "zh": "泰式炒河粉",
        "ja": "パッタイ"
      },
      "description": {
        "en": "Thai-style fried flat rice noodles with peanuts and lime",
        "ru": "Жареная плоская рисовая лапша по-тайски с арахисом и лаймом",
        "zh": "泰式花生酸橙炒河粉",
        "ja": "ピーナッツとライムを添えたタイ風揚げ平らビーフン"
      }
    },
    "bo-kho-chay": {
      "name": {
        "en": "Bò Kho Chay",
        "ru": "Bò Kho Chay",
        "zh": "Bò Kho Chay",
        "ja": "Bò Kho Chay"
      },
      "description": {
        "en": "Vegan Vietnamese “beef” stew with lemongrass (a little spicy) — mushrooms, shiitake, carrots, enoki, king oyster mushroom, tofu. With lettuce, cucumber, tomato",
        "ru": "Веганское вьетнамское рагу из говядины с лемонграссом (немного острым) — грибы, шиитаке, морковь, эноки, королевские вешенки, тофу. С салатом, огурцом, помидором",
        "zh": "纯素越南“牛肉”炖柠檬草（有点辣）——蘑菇、香菇、胡萝卜、金针菇、杏鲍菇、豆腐。配生菜、黄瓜、番茄",
        "ja": "レモングラス入りのビーガンベトナム産「ビーフ」シチュー（少しスパイシー） - マッシュルーム、シイタケ、ニンジン、エノキ、エリンギ、豆腐。レタス、キュウリ、トマト入り"
      }
    },
    "ga-xao-sa-ot": {
      "name": {
        "en": "Gà Xào Sả Ớt",
        "ru": "Gà Xào Sả Ớt",
        "zh": "Gà Xào Sả Ớt",
        "ja": "Gà Xào Sả Ớt"
      },
      "description": {
        "en": "Fried chicken with lemongrass and chili. With lettuce, cucumber, tomato",
        "ru": "Жареная курица с лемонграссом и чили. С салатом, огурцом, помидором",
        "zh": "炸鸡配柠檬草和辣椒。配生菜、黄瓜、番茄",
        "ja": "レモングラスと唐辛子を添えたフライドチキン。レタス、キュウリ、トマト入り"
      }
    },
    "tom-rang-bo-toi": {
      "name": {
        "en": "Tôm Rang Bơ Tỏi",
        "ru": "Tôm Rang Bơ Tỏi",
        "zh": "Tôm Rang Bơ Tỏi",
        "ja": "Tôm Rang Bơ Tỏi"
      },
      "description": {
        "en": "Shrimp in garlic butter. With salad, cucumber and rice",
        "ru": "Креветки в чесночном масле. С салатом, огурцом и рисом",
        "zh": "大蒜黄油虾。配沙拉、黄瓜和米饭",
        "ja": "エビのガーリックバター煮。サラダ、キュウリ、ライス付き"
      }
    },
    "rau-xao-thap-cam": {
      "name": {
        "en": "Rau Xào Thập Cẩm",
        "ru": "Rau Xào Thập Cẩm",
        "zh": "Rau Xào Thập Cẩm",
        "ja": "Rau Xào Thập Cẩm"
      },
      "description": {
        "en": "Mixed fried vegetables — broccoli, carrots, peppers, zucchini, onion, mushrooms",
        "ru": "Микс жареных овощей — брокколи, морковь, перец, кабачки, лук, грибы.",
        "zh": "混合油炸蔬菜——西兰花、胡萝卜、辣椒、西葫芦、洋葱、蘑菇",
        "ja": "野菜炒め — ブロッコリー、ニンジン、ピーマン、ズッキーニ、タマネギ、マッシュルーム"
      }
    },
    "curry-tofu": {
      "name": {
        "en": "Curry tofu (vegan)",
        "ru": "Карри тофу (веганский)",
        "zh": "咖喱豆腐（素食）",
        "ja": "カレー豆腐（ヴィーガン）"
      },
      "description": {
        "en": "Tofu with lemongrass and chili in yellow curry sauce (not very spicy). With vegetables",
        "ru": "Тофу с лемонграссом и перцем чили в желтом соусе карри (не очень остром). С овощами",
        "zh": "豆腐配柠檬草和辣椒黄咖喱酱（不是很辣）。配蔬菜",
        "ja": "レモングラスと唐辛子の入った豆腐のイエローカレーソース（あまり辛くない）。野菜入り"
      }
    },
    "bun-rieu": {
      "name": {
        "en": "Bún Riêu",
        "ru": "Bún Riêu",
        "zh": "Bún Riêu",
        "ja": "Bún Riêu"
      },
      "description": {
        "en": "Vietnamese Crab Meat Soup — rice noodles, fried tofu, tomatoes, beef, scallions, lemongrass, basil",
        "ru": "Вьетнамский суп с крабовым мясом — рисовая лапша, жареный тофу, помидоры, говядина, зеленый лук, лемонграсс, базилик.",
        "zh": "越南蟹肉汤 — 米粉、炸豆腐、西红柿、牛肉、葱、柠檬草、罗勒",
        "ja": "ベトナムのカニ肉スープ — ビーフン、油揚げ、トマト、牛肉、ねぎ、レモングラス、バジル"
      }
    },
    "bun-bo-hue": {
      "name": {
        "en": "Bún Bò Huế",
        "ru": "Bún Bò Huế",
        "zh": "Bún Bò Huế",
        "ja": "Bún Bò Huế"
      },
      "description": {
        "en": "Spicy Beef Soup — rice noodles, beef, scallions, lemongrass, basil",
        "ru": "Острый говяжий суп — рисовая лапша, говядина, зеленый лук, лемонграсс, базилик.",
        "zh": "辣牛肉汤 — 米粉、牛肉、葱、柠檬草、罗勒",
        "ja": "スパイシービーフスープ — ビーフン、牛肉、ねぎ、レモングラス、バジル"
      }
    }
  },
  "options": {
    "1": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "2": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "3": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "4": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "5": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "6": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "7": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "8": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "9": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "10": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "11": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "12": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "13": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "14": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "15": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "16": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "17": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "18": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "19": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "20": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "21": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "22": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "23": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "24": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "25": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "26": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    },
    "27": {
      "name": {
        "en": "Selection",
        "ru": "Выбор",
        "zh": "选择",
        "ja": "選択"
      }
    }
  },
  "optionValues": {
    "1": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "2": {
      "name": {
        "en": "chicken meat",
        "ru": "Куриное мясо",
        "zh": "鸡肉",
        "ja": "鶏肉"
      }
    },
    "3": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "4": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "5": {
      "name": {
        "en": "chicken meat",
        "ru": "Куриное мясо",
        "zh": "鸡肉",
        "ja": "鶏肉"
      }
    },
    "6": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "7": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "8": {
      "name": {
        "en": "chicken meat",
        "ru": "Куриное мясо",
        "zh": "鸡肉",
        "ja": "鶏肉"
      }
    },
    "9": {
      "name": {
        "en": "Beef",
        "ru": "Говядина",
        "zh": "牛肉",
        "ja": "牛肉"
      }
    },
    "10": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "11": {
      "name": {
        "en": "chicken meat",
        "ru": "Куриное мясо",
        "zh": "鸡肉",
        "ja": "鶏肉"
      }
    },
    "12": {
      "name": {
        "en": "Beef",
        "ru": "Говядина",
        "zh": "牛肉",
        "ja": "牛肉"
      }
    },
    "13": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "14": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "15": {
      "name": {
        "en": "Fried chicken",
        "ru": "Жареная курица",
        "zh": "炸鸡",
        "ja": "フライドチキン"
      }
    },
    "16": {
      "name": {
        "en": "Crispy fried duck",
        "ru": "Хрустящая жареная утка",
        "zh": "脆皮炸鸭",
        "ja": "カリカリ揚げ鴨"
      }
    },
    "18": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "19": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "20": {
      "name": {
        "en": "Fried chicken",
        "ru": "Жареная курица",
        "zh": "炸鸡",
        "ja": "フライドチキン"
      }
    },
    "21": {
      "name": {
        "en": "Crispy fried duck",
        "ru": "Хрустящая жареная утка",
        "zh": "脆皮炸鸭",
        "ja": "カリカリ揚げ鴨"
      }
    },
    "22": {
      "name": {
        "en": "Fried beef",
        "ru": "Жареная говядина",
        "zh": "炒牛肉",
        "ja": "牛肉のフライ"
      }
    },
    "23": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "24": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "25": {
      "name": {
        "en": "Fried chicken",
        "ru": "Жареная курица",
        "zh": "炸鸡",
        "ja": "フライドチキン"
      }
    },
    "26": {
      "name": {
        "en": "Crispy fried duck",
        "ru": "Хрустящая жареная утка",
        "zh": "脆皮炸鸭",
        "ja": "カリカリ揚げ鴨"
      }
    },
    "27": {
      "name": {
        "en": "Fried beef",
        "ru": "Жареная говядина",
        "zh": "炒牛肉",
        "ja": "牛肉のフライ"
      }
    },
    "28": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "29": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "30": {
      "name": {
        "en": "Fried chicken",
        "ru": "Жареная курица",
        "zh": "炸鸡",
        "ja": "フライドチキン"
      }
    },
    "31": {
      "name": {
        "en": "Crispy fried duck",
        "ru": "Хрустящая жареная утка",
        "zh": "脆皮炸鸭",
        "ja": "カリカリ揚げ鴨"
      }
    },
    "32": {
      "name": {
        "en": "Fried beef",
        "ru": "Жареная говядина",
        "zh": "炒牛肉",
        "ja": "牛肉のフライ"
      }
    },
    "33": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "34": {
      "name": {
        "en": "vegetables",
        "ru": "овощи",
        "zh": "蔬菜",
        "ja": "野菜"
      }
    },
    "35": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "36": {
      "name": {
        "en": "Breaded chicken breast",
        "ru": "Куриная грудка в панировке",
        "zh": "裹面包屑的鸡胸肉",
        "ja": "パン粉をまぶした鶏胸肉"
      }
    },
    "37": {
      "name": {
        "en": "Crispy duck",
        "ru": "Хрустящая утка",
        "zh": "脆皮鸭",
        "ja": "クリスピーダック"
      }
    },
    "39": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "40": {
      "name": {
        "en": "vegetables",
        "ru": "овощи",
        "zh": "蔬菜",
        "ja": "野菜"
      }
    },
    "41": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "42": {
      "name": {
        "en": "Breaded chicken breast",
        "ru": "Куриная грудка в панировке",
        "zh": "裹面包屑的鸡胸肉",
        "ja": "パン粉をまぶした鶏胸肉"
      }
    },
    "43": {
      "name": {
        "en": "Crispy duck",
        "ru": "Хрустящая утка",
        "zh": "脆皮鸭",
        "ja": "クリスピーダック"
      }
    },
    "44": {
      "name": {
        "en": "Beef",
        "ru": "Говядина",
        "zh": "牛肉",
        "ja": "牛肉"
      }
    },
    "45": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "46": {
      "name": {
        "en": "vegetables",
        "ru": "овощи",
        "zh": "蔬菜",
        "ja": "野菜"
      }
    },
    "47": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "48": {
      "name": {
        "en": "Breaded chicken breast",
        "ru": "Куриная грудка в панировке",
        "zh": "裹面包屑的鸡胸肉",
        "ja": "パン粉をまぶした鶏胸肉"
      }
    },
    "49": {
      "name": {
        "en": "Crispy duck",
        "ru": "Хрустящая утка",
        "zh": "脆皮鸭",
        "ja": "クリスピーダック"
      }
    },
    "50": {
      "name": {
        "en": "Beef",
        "ru": "Говядина",
        "zh": "牛肉",
        "ja": "牛肉"
      }
    },
    "51": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "52": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "53": {
      "name": {
        "en": "Beef",
        "ru": "Говядина",
        "zh": "牛肉",
        "ja": "牛肉"
      }
    },
    "54": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "55": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "56": {
      "name": {
        "en": "chicken meat",
        "ru": "Куриное мясо",
        "zh": "鸡肉",
        "ja": "鶏肉"
      }
    },
    "57": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "58": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "59": {
      "name": {
        "en": "chicken meat",
        "ru": "Куриное мясо",
        "zh": "鸡肉",
        "ja": "鶏肉"
      }
    },
    "60": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "61": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "62": {
      "name": {
        "en": "chicken meat",
        "ru": "Куриное мясо",
        "zh": "鸡肉",
        "ja": "鶏肉"
      }
    },
    "64": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "65": {
      "name": {
        "en": "chicken meat",
        "ru": "Куриное мясо",
        "zh": "鸡肉",
        "ja": "鶏肉"
      }
    },
    "66": {
      "name": {
        "en": "Beef",
        "ru": "Говядина",
        "zh": "牛肉",
        "ja": "牛肉"
      }
    },
    "67": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "68": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "69": {
      "name": {
        "en": "Fried chicken",
        "ru": "Жареная курица",
        "zh": "炸鸡",
        "ja": "フライドチキン"
      }
    },
    "70": {
      "name": {
        "en": "Crispy fried duck",
        "ru": "Хрустящая жареная утка",
        "zh": "脆皮炸鸭",
        "ja": "カリカリ揚げ鴨"
      }
    },
    "71": {
      "name": {
        "en": "Fried beef",
        "ru": "Жареная говядина",
        "zh": "炒牛肉",
        "ja": "牛肉のフライ"
      }
    },
    "72": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "73": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "74": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "75": {
      "name": {
        "en": "Fried chicken",
        "ru": "Жареная курица",
        "zh": "炸鸡",
        "ja": "フライドチキン"
      }
    },
    "76": {
      "name": {
        "en": "Crispy fried duck",
        "ru": "Хрустящая жареная утка",
        "zh": "脆皮炸鸭",
        "ja": "カリカリ揚げ鴨"
      }
    },
    "77": {
      "name": {
        "en": "Fried beef",
        "ru": "Жареная говядина",
        "zh": "炒牛肉",
        "ja": "牛肉のフライ"
      }
    },
    "78": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "79": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "80": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "81": {
      "name": {
        "en": "Fried chicken",
        "ru": "Жареная курица",
        "zh": "炸鸡",
        "ja": "フライドチキン"
      }
    },
    "82": {
      "name": {
        "en": "Crispy fried duck",
        "ru": "Хрустящая жареная утка",
        "zh": "脆皮炸鸭",
        "ja": "カリカリ揚げ鴨"
      }
    },
    "83": {
      "name": {
        "en": "Fried beef",
        "ru": "Жареная говядина",
        "zh": "炒牛肉",
        "ja": "牛肉のフライ"
      }
    },
    "84": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "85": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "86": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "87": {
      "name": {
        "en": "Fried chicken",
        "ru": "Жареная курица",
        "zh": "炸鸡",
        "ja": "フライドチキン"
      }
    },
    "88": {
      "name": {
        "en": "Crispy fried duck",
        "ru": "Хрустящая жареная утка",
        "zh": "脆皮炸鸭",
        "ja": "カリカリ揚げ鴨"
      }
    },
    "89": {
      "name": {
        "en": "Fried beef",
        "ru": "Жареная говядина",
        "zh": "炒牛肉",
        "ja": "牛肉のフライ"
      }
    },
    "90": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "91": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "92": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "93": {
      "name": {
        "en": "Fried chicken",
        "ru": "Жареная курица",
        "zh": "炸鸡",
        "ja": "フライドチキン"
      }
    },
    "94": {
      "name": {
        "en": "Crispy fried duck",
        "ru": "Хрустящая жареная утка",
        "zh": "脆皮炸鸭",
        "ja": "カリカリ揚げ鴨"
      }
    },
    "95": {
      "name": {
        "en": "Fried beef",
        "ru": "Жареная говядина",
        "zh": "炒牛肉",
        "ja": "牛肉のフライ"
      }
    },
    "96": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "97": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "98": {
      "name": {
        "en": "vegetables",
        "ru": "овощи",
        "zh": "蔬菜",
        "ja": "野菜"
      }
    },
    "99": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "100": {
      "name": {
        "en": "Breaded chicken breast",
        "ru": "Куриная грудка в панировке",
        "zh": "裹面包屑的鸡胸肉",
        "ja": "パン粉をまぶした鶏胸肉"
      }
    },
    "101": {
      "name": {
        "en": "Crispy duck",
        "ru": "Хрустящая утка",
        "zh": "脆皮鸭",
        "ja": "クリスピーダック"
      }
    },
    "102": {
      "name": {
        "en": "Beef",
        "ru": "Говядина",
        "zh": "牛肉",
        "ja": "牛肉"
      }
    },
    "103": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "104": {
      "name": {
        "en": "Mix (beef, shrimp, chicken)",
        "ru": "Микс (говядина, креветки, курица)",
        "zh": "混合（牛肉、虾、鸡肉）",
        "ja": "ミックス（牛肉、エビ、鶏肉）"
      }
    },
    "105": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "106": {
      "name": {
        "en": "vegetables",
        "ru": "овощи",
        "zh": "蔬菜",
        "ja": "野菜"
      }
    },
    "107": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "108": {
      "name": {
        "en": "Breaded chicken breast",
        "ru": "Куриная грудка в панировке",
        "zh": "裹面包屑的鸡胸肉",
        "ja": "パン粉をまぶした鶏胸肉"
      }
    },
    "109": {
      "name": {
        "en": "Crispy duck",
        "ru": "Хрустящая утка",
        "zh": "脆皮鸭",
        "ja": "クリスピーダック"
      }
    },
    "110": {
      "name": {
        "en": "Beef",
        "ru": "Говядина",
        "zh": "牛肉",
        "ja": "牛肉"
      }
    },
    "111": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "112": {
      "name": {
        "en": "Mix (beef, shrimp, chicken)",
        "ru": "Микс (говядина, креветки, курица)",
        "zh": "混合（牛肉、虾、鸡肉）",
        "ja": "ミックス（牛肉、エビ、鶏肉）"
      }
    },
    "113": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "114": {
      "name": {
        "en": "vegetables",
        "ru": "овощи",
        "zh": "蔬菜",
        "ja": "野菜"
      }
    },
    "115": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "116": {
      "name": {
        "en": "Breaded chicken breast",
        "ru": "Куриная грудка в панировке",
        "zh": "裹面包屑的鸡胸肉",
        "ja": "パン粉をまぶした鶏胸肉"
      }
    },
    "117": {
      "name": {
        "en": "Crispy duck",
        "ru": "Хрустящая утка",
        "zh": "脆皮鸭",
        "ja": "クリスピーダック"
      }
    },
    "118": {
      "name": {
        "en": "Beef",
        "ru": "Говядина",
        "zh": "牛肉",
        "ja": "牛肉"
      }
    },
    "119": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "120": {
      "name": {
        "en": "Tofu",
        "ru": "Тофу",
        "zh": "豆腐",
        "ja": "豆腐"
      }
    },
    "121": {
      "name": {
        "en": "Chicken",
        "ru": "Курица",
        "zh": "鸡",
        "ja": "チキン"
      }
    },
    "122": {
      "name": {
        "en": "Fried chicken",
        "ru": "Жареная курица",
        "zh": "炸鸡",
        "ja": "フライドチキン"
      }
    },
    "123": {
      "name": {
        "en": "Crispy fried duck",
        "ru": "Хрустящая жареная утка",
        "zh": "脆皮炸鸭",
        "ja": "カリカリ揚げ鴨"
      }
    },
    "124": {
      "name": {
        "en": "Fried beef",
        "ru": "Жареная говядина",
        "zh": "炒牛肉",
        "ja": "牛肉のフライ"
      }
    },
    "125": {
      "name": {
        "en": "Shrimp",
        "ru": "Креветки",
        "zh": "虾",
        "ja": "エビ"
      }
    },
    "126": {
      "name": {
        "en": "Rice",
        "ru": "Рис",
        "zh": "米饭",
        "ja": "米"
      }
    },
    "127": {
      "name": {
        "en": "Bun (rice noodles)",
        "ru": "Булочка (рисовая лапша)",
        "zh": "包子（米粉）",
        "ja": "パン（ビーフン）"
      }
    },
    "128": {
      "name": {
        "en": "Rice",
        "ru": "Рис",
        "zh": "米饭",
        "ja": "米"
      }
    },
    "129": {
      "name": {
        "en": "Bun (rice noodles)",
        "ru": "Булочка (рисовая лапша)",
        "zh": "包子（米粉）",
        "ja": "パン（ビーフン）"
      }
    }
  }
}

function value(entry: Entry | undefined, locale: Locale, fallback: string, field: 'name' | 'description' = 'name'): string {
  if (locale === 'de') return fallback
  return entry?.[field]?.[locale] ?? fallback
}

export function localizeCategory(slug: string, locale: Locale, fallback: string, field: 'name' | 'description' = 'name'): string {
  return value(data.categories[slug], locale, fallback, field)
}

export function localizeDish(slug: string, locale: Locale, fallback: string, field: 'name' | 'description' = 'name'): string {
  return value(data.dishes[slug], locale, fallback, field)
}

export function localizeOption(id: string, locale: Locale, fallback: string): string {
  return value(data.options[id], locale, fallback)
}

export function localizeOptionValue(id: string, locale: Locale, fallback: string): string {
  return value(data.optionValues[id], locale, fallback)
}
