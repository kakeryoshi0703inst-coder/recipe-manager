/**
 * Search Normalizer & Synonyms Dictionary
 * Supports Japanese Hiragana, Katakana, Kanji, and English variations.
 */

// Synonym dictionary mapping aliases to canonical forms
const SYNONYM_GROUPS = [
  ['玉ねぎ', 'たまねぎ', 'タマネギ', 'オニオン', 'onion'],
  ['にんじん', 'ニンジン', '人参', 'キャロット', 'carrot'],
  ['じゃがいも', 'ジャガイモ', '馬鈴薯', 'ポテト', 'potato'],
  ['鶏肉', 'とり肉', 'トリ肉', 'チキン', '鶏もも肉', '鶏むね肉', 'ささみ', 'chicken'],
  ['豚肉', 'ぶた肉', 'ブタ肉', 'ポーク', '豚こま', '豚ロース', '豚バラ', 'pork'],
  ['牛肉', 'ぎゅう肉', '牛', 'ビーフ', 'beef'],
  ['卵', 'たまご', 'タマゴ', '玉子', 'egg'],
  ['豆腐', 'とうふ', 'トウフ', 'tofu'],
  ['ねぎ', 'ネギ', '葱', '長ねぎ', '長ネギ', '白ねぎ', '青ねぎ'],
  ['キャベツ', 'きゃべつ', 'cabbage'],
  ['白菜', 'はくさい', 'ハクサイ'],
  ['大根', 'だいこん', 'ダイコン', 'radish'],
  ['トマト', 'とまと', 'tomato'],
  ['きゅうり', 'キュウリ', '胡瓜', 'cucumber'],
  ['醤油', 'しょうゆ', 'ショウユ', 'しょう油', 'soy sauce'],
  ['みりん', '味醂', 'ミリン'],
  ['酒', '料理酒', 'さけ', 'サケ'],
  ['味噌', 'みそ', 'ミソ', 'miso'],
  ['砂糖', 'さとう', 'シュガー', 'sugar'],
  ['塩', 'しお', 'ソルト', 'salt'],
  ['カレー', 'カレールー', 'カレールゥ', 'curry']
];

// Katakana to Hiragana converter
function katakanaToHiragana(str) {
  return str.replace(/[\u30a1-\u30f6]/g, match => {
    const chr = match.charCodeAt(0) - 0x60;
    return String.fromCharCode(chr);
  });
}

// Normalize a text string into comparable tokens
export function normalizeText(text) {
  if (!text) return '';
  let normalized = text.toString().toLowerCase().trim();
  normalized = katakanaToHiragana(normalized);
  // remove full-width/half-width space differences
  normalized = normalized.replace(/\s+/g, ' ');
  return normalized;
}

// Get all matching synonym variations for a given keyword
export function getSynonyms(query) {
  const normQuery = normalizeText(query);
  const foundGroup = SYNONYM_GROUPS.find(group =>
    group.some(item => normalizeText(item).includes(normQuery) || normQuery.includes(normalizeText(item)))
  );

  if (foundGroup) {
    return foundGroup.map(item => normalizeText(item));
  }
  return [normQuery];
}

// Multi-field intelligent recipe filter
export function matchRecipe(recipe, query, filters = {}) {
  // 1. Text search matching
  if (query && query.trim() !== '') {
    const searchTerms = getSynonyms(query);
    
    const targetTexts = [
      recipe.title,
      recipe.category,
      recipe.difficulty,
      ...(recipe.tags || []),
      ...(recipe.ingredients || []).map(i => `${i.name} ${i.normalizedName || ''}`),
      recipe.notes || '',
      recipe.tips || ''
    ].map(t => normalizeText(t));

    const isMatch = searchTerms.some(term =>
      targetTexts.some(target => target.includes(term))
    );

    if (!isMatch) return false;
  }

  // 2. Category filter
  if (filters.category && filters.category !== 'all') {
    if (recipe.category !== filters.category) return false;
  }

  // 3. Difficulty filter
  if (filters.difficulty && filters.difficulty !== 'all') {
    if (recipe.difficulty !== filters.difficulty) return false;
  }

  // 4. Tags filter
  if (filters.tag && filters.tag !== 'all') {
    if (!recipe.tags || !recipe.tags.includes(filters.tag)) return false;
  }

  // 5. Favorites filter
  if (filters.onlyFavorites) {
    if (!recipe.isFavorite) return false;
  }

  return true;
}
