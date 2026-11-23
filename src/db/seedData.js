/**
 * Rich seed data for Recipe Manager (Master Ver.6)
 */

export const initialRecipes = [
  {
    id: 'rec_1',
    title: '極旨ジューシー照り焼きチキン',
    category: 'main',
    servings: 2,
    difficulty: 'easy',
    timeMinutes: 15,
    tags: ['時短', '簡単', 'お弁当', '高タンパク'],
    isFavorite: true,
    viewCount: 14,
    lastViewedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    createdAt: '2026-08-15T10:00:00.000Z',
    updatedAt: '2026-08-15T10:00:00.000Z',
    imageUrl: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&auto=format&fit=crop&q=80',
    sourceUrl: 'https://example.com/recipes/teriyaki-chicken',
    ingredients: [
      { id: 'i1', name: '鶏もも肉', amount: 300, unit: 'g', normalizedName: '鶏肉' },
      { id: 'i2', name: '醤油', amount: 2, unit: '大さじ', normalizedName: '醤油' },
      { id: 'i3', name: 'みりん', amount: 2, unit: '大さじ', normalizedName: 'みりん' },
      { id: 'i4', name: '酒', amount: 1, unit: '大さじ', normalizedName: '酒' },
      { id: 'i5', name: '砂糖', amount: 1, unit: '大さじ', normalizedName: '砂糖' },
      { id: 'i6', name: 'サラダ油', amount: 1, unit: '小さじ', normalizedName: '油' },
    ],
    steps: [
      {
        order: 1,
        instruction: '鶏肉の余分な脂と筋を取り除き、フォークで皮全体に数カ所穴を開けて一口大に切る。',
        timerSeconds: 0,
        tips: '皮に穴を開けると味が染み込みやすく、縮みを防げます。'
      },
      {
        order: 2,
        instruction: 'フライパンにサラダ油を中火で熱し、鶏肉の皮目を下にして香ばしい焼き色がつくまで約4分焼く。',
        timerSeconds: 240,
        tips: '皮がパリッとするまであまり動かさないのがコツ。'
      },
      {
        order: 3,
        instruction: '裏返して蓋をし、弱火で約3分蒸し焼きにして中まで火を通す。',
        timerSeconds: 180,
        tips: '蒸し焼きでふっくらジューシーに仕上がります。'
      },
      {
        order: 4,
        instruction: '余分な油をペーパーで拭き取り、醤油・みりん・酒・砂糖を加えて強めの中火で煮絡める。',
        timerSeconds: 120,
        tips: 'タレにとろみがついて照りが出たら完成です！'
      }
    ],
    tips: '調味料をあらかじめ混ぜ合わせておくと、焦げ付かずに素早く絡められます。',
    notes: '作り置きでお弁当のおかずにも最適。冷蔵で3日間保存可能。',
    nutrition: {
      calories: 420,
      protein: 28.5,
      fat: 22.0,
      carbs: 14.2
    }
  },
  {
    id: 'rec_2',
    title: 'じっくり炒め玉ねぎの濃厚ポークカレー',
    category: 'staple',
    servings: 4,
    difficulty: 'medium',
    timeMinutes: 40,
    tags: ['定番', '作り置き', 'がっつり'],
    isFavorite: true,
    viewCount: 28,
    lastViewedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    createdAt: '2026-08-10T12:00:00.000Z',
    updatedAt: '2026-08-10T12:00:00.000Z',
    imageUrl: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&auto=format&fit=crop&q=80',
    sourceUrl: 'https://example.com/recipes/pork-curry',
    ingredients: [
      { id: 'i21', name: '豚こま切れ肉', amount: 300, unit: 'g', normalizedName: '豚肉' },
      { id: 'i22', name: '玉ねぎ', amount: 2, unit: '個', normalizedName: '玉ねぎ' },
      { id: 'i23', name: 'にんじん', amount: 1, unit: '本', normalizedName: '人参' },
      { id: 'i24', name: 'じゃがいも', amount: 2, unit: '個', normalizedName: 'じゃがいも' },
      { id: 'i25', name: 'カレールー', amount: 1, unit: '箱(4皿分)', normalizedName: 'カレールー' },
      { id: 'i26', name: '水', amount: 700, unit: 'ml', normalizedName: '水' },
      { id: 'i27', name: 'サラダ油', amount: 1, unit: '大さじ', normalizedName: '油' }
    ],
    steps: [
      {
        order: 1,
        instruction: '玉ねぎは薄切り、にんじんとじゃがいもは一口大の乱切りにする。じゃがいもは水にさらしておく。',
        timerSeconds: 0,
        tips: ''
      },
      {
        order: 2,
        instruction: '深鍋に油を熱し、玉ねぎをあめ色になるまで中火〜弱火で約10分じっくり炒める。',
        timerSeconds: 600,
        tips: '少量のお湯を加えながら炒めると時短であめ色になります。'
      },
      {
        order: 3,
        instruction: '豚肉、にんじん、じゃがいもを加え、豚肉の色が変わるまで全体を炒め合わせる。',
        timerSeconds: 180,
        tips: ''
      },
      {
        order: 4,
        instruction: '水を加えて強火にし、沸騰したらアクを取り、蓋をして弱火で15分煮込む。',
        timerSeconds: 900,
        tips: '具材が柔らかくなるまでしっかり煮ます。'
      },
      {
        order: 5,
        instruction: '火を止めてカレールーを割り入れ、よく溶かしてから弱火でさらに5分とろみがつくまで煮込む。',
        timerSeconds: 300,
        tips: 'ルーを入れる時は必ず火を止めること（ダマを防ぎます）。'
      }
    ],
    tips: '隠し味にウスターソース小さじ1とインスタントコーヒーひとつまみを入れるとコクが深まります。',
    notes: '一晩寝かせるとさらに美味しくなります。',
    nutrition: {
      calories: 680,
      protein: 21.0,
      fat: 26.5,
      carbs: 88.0
    }
  },
  {
    id: 'rec_3',
    title: 'ほっこり優しい 母の味 肉じゃが',
    category: 'main',
    servings: 2,
    difficulty: 'easy',
    timeMinutes: 25,
    tags: ['定番', '和食', '節約', '野菜たっぷり'],
    isFavorite: false,
    viewCount: 9,
    lastViewedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    createdAt: '2026-08-01T08:00:00.000Z',
    updatedAt: '2026-08-01T08:00:00.000Z',
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=80',
    ingredients: [
      { id: 'i31', name: '牛豚合挽肉または豚こま肉', amount: 150, unit: 'g', normalizedName: '豚肉' },
      { id: 'i32', name: 'じゃがいも', amount: 2, unit: '個', normalizedName: 'じゃがいも' },
      { id: 'i33', name: '玉ねぎ', amount: 1, unit: '個', normalizedName: '玉ねぎ' },
      { id: 'i34', name: 'にんじん', amount: 0.5, unit: '本', normalizedName: '人参' },
      { id: 'i35', name: 'だし汁', amount: 250, unit: 'ml', normalizedName: 'だし汁' },
      { id: 'i36', name: '醤油', amount: 2, unit: '大さじ', normalizedName: '醤油' },
      { id: 'i37', name: 'みりん', amount: 2, unit: '大さじ', normalizedName: 'みりん' },
      { id: 'i38', name: '砂糖', amount: 1.5, unit: '大さじ', normalizedName: '砂糖' }
    ],
    steps: [
      {
        order: 1,
        instruction: 'じゃがいもは4等分、人参は乱切り、玉ねぎはくし形切りにする。',
        timerSeconds: 0,
        tips: 'じゃがいもの面取りをすると煮崩れを防げます。'
      },
      {
        order: 2,
        instruction: '鍋に油少々を熱し、肉と野菜を炒める。油が回ったらだし汁・砂糖・みりんを加える。',
        timerSeconds: 180,
        tips: '甘みを先に染み込ませるのがポイント。'
      },
      {
        order: 3,
        instruction: '落とし蓋をして弱めの中火で約10分煮る。',
        timerSeconds: 600,
        tips: 'アルミホイルで落とし蓋を作ると簡単です。'
      },
      {
        order: 4,
        instruction: '醤油を加え、汁気が少なくなるまで弱火で約8分煮詰めて火を止める。',
        timerSeconds: 480,
        tips: '火を止めて冷ます過程で味がグッと染み込みます。'
      }
    ],
    tips: '一度冷ますことで味が染み込みます。食べる直前に再度温めてください。',
    notes: 'しらたきやいんげんを加えても美味しいです。',
    nutrition: {
      calories: 360,
      protein: 14.5,
      fat: 11.2,
      carbs: 48.0
    }
  },
  {
    id: 'rec_4',
    title: 'ふわとろ 絶品だし巻き卵',
    category: 'salad',
    servings: 2,
    difficulty: 'easy',
    timeMinutes: 10,
    tags: ['時短', '簡単', '節約', '高タンパク', 'お弁当'],
    isFavorite: true,
    viewCount: 22,
    lastViewedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    createdAt: '2026-08-20T07:00:00.000Z',
    updatedAt: '2026-08-20T07:00:00.000Z',
    imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&auto=format&fit=crop&q=80',
    ingredients: [
      { id: 'i41', name: '卵', amount: 3, unit: '個', normalizedName: '卵' },
      { id: 'i42', name: '和風顆粒だし', amount: 0.5, unit: '小さじ', normalizedName: 'だし' },
      { id: 'i43', name: '水', amount: 50, unit: 'ml', normalizedName: '水' },
      { id: 'i44', name: '薄口醤油', amount: 1, unit: '小さじ', normalizedName: '醤油' },
      { id: 'i45', name: 'みりん', amount: 1, unit: '小さじ', normalizedName: 'みりん' }
    ],
    steps: [
      {
        order: 1,
        instruction: 'ボウルに卵を割り入れ、白身を切るように菜箸でよく溶きほぐし、だし汁・調味料を混ぜる。',
        timerSeconds: 0,
        tips: '泡立てずに箸先を底につけて左右に切るように混ぜます。'
      },
      {
        order: 2,
        instruction: '卵焼き器を中火で熱し油をなじませ、卵液の1/3を流し入れて奥から手前に巻く。',
        timerSeconds: 60,
        tips: '気泡ができたら箸先でつぶして平らにします。'
      },
      {
        order: 3,
        instruction: '巻いた卵を奥に送り、油を引いて残りの卵液を2回に分けて流し入れ同様に巻く。',
        timerSeconds: 120,
        tips: '巻いた卵の下にも卵液を流し入れると一体感が出ます。'
      }
    ],
    tips: '焼き上がったら巻きすやキッチンペーパーで包んで少し置くと形が綺麗に整います。',
    notes: 'お弁当や朝ごはんに大活躍。',
    nutrition: {
      calories: 195,
      protein: 15.2,
      fat: 13.8,
      carbs: 2.1
    }
  },
  {
    id: 'rec_5',
    title: '豆腐とわかめの王道お味噌汁',
    category: 'soup',
    servings: 2,
    difficulty: 'easy',
    timeMinutes: 8,
    tags: ['時短', '簡単', '低カロリー', '定番'],
    isFavorite: false,
    viewCount: 6,
    lastViewedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    createdAt: '2026-08-05T07:30:00.000Z',
    updatedAt: '2026-08-05T07:30:00.000Z',
    imageUrl: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800&auto=format&fit=crop&q=80',
    ingredients: [
      { id: 'i51', name: '絹ごし豆腐', amount: 0.5, unit: '丁', normalizedName: '豆腐' },
      { id: 'i52', name: '乾燥わかめ', amount: 2, unit: 'g', normalizedName: 'わかめ' },
      { id: 'i53', name: 'だし汁', amount: 400, unit: 'ml', normalizedName: 'だし汁' },
      { id: 'i54', name: '味噌', amount: 1.5, unit: '大さじ', normalizedName: '味噌' },
      { id: 'i55', name: '刻みねぎ', amount: 1, unit: '大さじ', normalizedName: 'ねぎ' }
    ],
    steps: [
      {
        order: 1,
        instruction: '豆腐は1.5cm角に切る。鍋にだし汁を入れて中火にかける。',
        timerSeconds: 0,
        tips: ''
      },
      {
        order: 2,
        instruction: '煮立ったら豆腐と乾燥わかめを加え、ひと煮立ちさせる。',
        timerSeconds: 120,
        tips: ''
      },
      {
        order: 3,
        instruction: '火を止めて味噌を溶き入れ、お椀に注いで刻みねぎを散らす。',
        timerSeconds: 60,
        tips: '味噌を入れた後は沸騰させないことが香り高く仕上げる秘訣です。'
      }
    ],
    tips: '味噌は沸騰させると風味が飛んでしまうので、必ず火を止めてから溶いてください。',
    notes: 'きのこや油揚げを追加しても美味しい。',
    nutrition: {
      calories: 85,
      protein: 6.4,
      fat: 3.2,
      carbs: 6.5
    }
  }
];

// In-fridge Inventory with realistic expiration timestamps
const now = Date.now();
const oneDayMs = 24 * 60 * 60 * 1000;

export const initialInventory = [
  {
    id: 'inv_1',
    name: '卵',
    normalizedName: '卵',
    quantity: 6,
    unit: '個',
    location: 'fridge',
    expireDate: new Date(now + oneDayMs * 1).toISOString().split('T')[0], // 1日後 (期限間近)
    memo: '10個パックの残り',
    createdAt: new Date(now - oneDayMs * 7).toISOString()
  },
  {
    id: 'inv_2',
    name: '玉ねぎ',
    normalizedName: '玉ねぎ',
    quantity: 3,
    unit: '個',
    location: 'veg',
    expireDate: new Date(now + oneDayMs * 10).toISOString().split('T')[0], // 10日後 (余裕)
    memo: 'ネット入り徳用',
    createdAt: new Date(now - oneDayMs * 2).toISOString()
  },
  {
    id: 'inv_3',
    name: '鶏もも肉',
    normalizedName: '鶏肉',
    quantity: 300,
    unit: 'g',
    location: 'fridge',
    expireDate: new Date(now + oneDayMs * 0).toISOString().split('T')[0], // 今日期限！
    memo: '本日中に調理推奨',
    createdAt: new Date(now - oneDayMs * 2).toISOString()
  },
  {
    id: 'inv_4',
    name: '絹ごし豆腐',
    normalizedName: '豆腐',
    quantity: 1,
    unit: '丁',
    location: 'fridge',
    expireDate: new Date(now - oneDayMs * 1).toISOString().split('T')[0], // 1日前に切れた！要確認
    memo: '冷奴用',
    createdAt: new Date(now - oneDayMs * 5).toISOString()
  },
  {
    id: 'inv_5',
    name: 'にんじん',
    normalizedName: '人参',
    quantity: 2,
    unit: '本',
    location: 'veg',
    expireDate: new Date(now + oneDayMs * 4).toISOString().split('T')[0], // 4日後
    memo: '3本入り',
    createdAt: new Date(now - oneDayMs * 3).toISOString()
  },
  {
    id: 'inv_6',
    name: '醤油',
    normalizedName: '醤油',
    quantity: 1,
    unit: '本(500ml)',
    location: 'pantry',
    expireDate: new Date(now + oneDayMs * 180).toISOString().split('T')[0],
    memo: '特選丸大豆醤油',
    createdAt: new Date(now - oneDayMs * 20).toISOString()
  },
  {
    id: 'inv_7',
    name: 'みりん',
    normalizedName: 'みりん',
    quantity: 1,
    unit: '本(500ml)',
    location: 'pantry',
    expireDate: new Date(now + oneDayMs * 180).toISOString().split('T')[0],
    memo: '本みりん',
    createdAt: new Date(now - oneDayMs * 20).toISOString()
  },
  {
    id: 'inv_8',
    name: '乾燥わかめ',
    normalizedName: 'わかめ',
    quantity: 1,
    unit: '袋(50g)',
    location: 'pantry',
    expireDate: new Date(now + oneDayMs * 120).toISOString().split('T')[0],
    memo: '',
    createdAt: new Date(now - oneDayMs * 15).toISOString()
  },
  {
    id: 'inv_9',
    name: '豚こま切れ肉',
    normalizedName: '豚肉',
    quantity: 200,
    unit: 'g',
    location: 'freezer',
    expireDate: new Date(now + oneDayMs * 14).toISOString().split('T')[0],
    memo: '小分け冷凍済み',
    createdAt: new Date(now - oneDayMs * 6).toISOString()
  }
];

export const initialShoppingItems = [
  {
    id: 'shop_1',
    name: 'カレールー',
    quantity: 1,
    unit: '箱',
    isChecked: false,
    memo: '辛口か中辛',
    recipeId: 'rec_2',
    recipeTitle: 'じっくり炒め玉ねぎの濃厚ポークカレー',
    suggestedStore: 'OKストア',
    createdAt: new Date(now - 1000 * 60 * 60 * 4).toISOString()
  },
  {
    id: 'shop_2',
    name: 'じゃがいも',
    quantity: 2,
    unit: '個',
    isChecked: false,
    memo: 'カレー用（在庫0個のため買い足し）',
    recipeId: 'rec_2',
    recipeTitle: 'じっくり炒め玉ねぎの濃厚ポークカレー',
    suggestedStore: 'ライフ',
    createdAt: new Date(now - 1000 * 60 * 60 * 4).toISOString()
  },
  {
    id: 'shop_3',
    name: '牛乳',
    quantity: 1,
    unit: '本(1L)',
    isChecked: true,
    memo: '低脂肪乳でも可',
    recipeId: null,
    recipeTitle: null,
    suggestedStore: '西友',
    createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString()
  }
];

export const initialStores = [
  { id: 'st_1', name: 'OKストア (中央店)', memo: '全体的に安い。肉・調味料がおすすめ', isDefault: true },
  { id: 'st_2', name: 'ライフ (駅前店)', memo: '生鮮食品と惣菜が新鮮。ポイント還元あり' },
  { id: 'st_3', name: 'イオン (南口店)', memo: 'トップバリュ商品が格安。24時間営業' },
  { id: 'st_4', name: '八百屋 八百吉', memo: '野菜と果物が地域最安値' }
];

export const initialProductPrices = [
  {
    id: 'pp_1',
    productName: '卵 (10個入)',
    normalizedName: '卵',
    baseAmount: 10,
    baseUnit: '個',
    storePrices: [
      { storeId: 'st_1', price: 238, capacity: 10, unit: '個', date: '2026-09-01' },
      { storeId: 'st_2', price: 268, capacity: 10, unit: '個', date: '2026-09-03' },
      { storeId: 'st_3', price: 248, capacity: 10, unit: '個', date: '2026-09-02' }
    ]
  },
  {
    id: 'pp_2',
    productName: '鶏もも肉 (国産/100g)',
    normalizedName: '鶏肉',
    baseAmount: 100,
    baseUnit: 'g',
    storePrices: [
      { storeId: 'st_1', price: 98, capacity: 100, unit: 'g', date: '2026-09-04' },
      { storeId: 'st_2', price: 128, capacity: 100, unit: 'g', date: '2026-09-05' },
      { storeId: 'st_3', price: 108, capacity: 100, unit: 'g', date: '2026-09-02' }
    ]
  },
  {
    id: 'pp_3',
    productName: '玉ねぎ',
    normalizedName: '玉ねぎ',
    baseAmount: 1,
    baseUnit: '個',
    storePrices: [
      { storeId: 'st_1', price: 198, capacity: 3, unit: '個', date: '2026-09-03' }, // 1個あたり66円
      { storeId: 'st_2', price: 78, capacity: 1, unit: '個', date: '2026-09-05' },  // 1個あたり78円
      { storeId: 'st_4', price: 150, capacity: 3, unit: '個', date: '2026-09-06' }  // 1個あたり50円 (最安)
    ]
  },
  {
    id: 'pp_4',
    productName: '牛乳 (1000ml)',
    normalizedName: '牛乳',
    baseAmount: 1000,
    baseUnit: 'ml',
    storePrices: [
      { storeId: 'st_1', price: 218, capacity: 1000, unit: 'ml', date: '2026-09-02' },
      { storeId: 'st_2', price: 238, capacity: 1000, unit: 'ml', date: '2026-09-04' },
      { storeId: 'st_3', price: 198, capacity: 1000, unit: 'ml', date: '2026-09-05' }
    ]
  }
];
