import type { Locale } from './locales'

type Localized = Partial<Record<Locale, string>>
type Entry = { name: Localized; description?: Localized }

const data: {
  categories: Record<string, Entry>
  dishes: Record<string, Entry>
  options: Record<string, Entry>
  optionValues: Record<string, Entry>
} = {
  "categories": {},
  "dishes": {},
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
