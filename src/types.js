/**
 * Recipe Manager - Types & Constants
 * Master Ver.6 Compliant Data Models
 */

export const Categories = [
  { id: 'staple', name: '主食', icon: 'Utensils' },
  { id: 'main', name: '主菜・副食', icon: 'Beef' },
  { id: 'soup', name: '汁物', icon: 'Soup' },
  { id: 'dessert', name: 'デザート', icon: 'Cake' },
  { id: 'salad', name: 'サラダ・小鉢', icon: 'Salad' },
  { id: 'prep', name: '作り置き・常備菜', icon: 'Archive' },
];

export const StorageLocations = [
  { id: 'fridge', name: '冷蔵室', icon: 'Refrigerator' },
  { id: 'veg', name: '野菜室', icon: 'Carrot' },
  { id: 'freezer', name: '冷凍庫', icon: 'Snowflake' },
  { id: 'pantry', name: '常温・パントリー', icon: 'Package' },
];

export const Difficulties = [
  { id: 'easy', name: '初級 (かんたん)', color: 'emerald' },
  { id: 'medium', name: '中級 (ふつう)', color: 'amber' },
  { id: 'hard', name: '上級 (本格的)', color: 'rose' },
];

export const PopularTags = [
  '時短', '簡単', '節約', '作り置き', '高タンパク', '低カロリー', 'ヘルシー', '野菜たっぷり', 'お弁当', '電子レンジ'
];
