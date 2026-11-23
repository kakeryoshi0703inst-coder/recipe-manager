/**
 * Recipe List View Component
 * Search with synonym normalization, Category & Tag filtering, Sort & View toggles.
 */

import { Categories, Difficulties, PopularTags } from '../types.js';
import { matchRecipe } from '../services/searchNormalizer.js';
import { analyzeFridgeRecommendations } from '../services/aiRecommendation.js';

export function renderRecipeListView(container, {
  recipes,
  inventory,
  searchQuery,
  currentCategory,
  currentTag,
  currentDifficulty,
  onlyFavorites,
  sortBy,
  viewMode, // 'grid' | 'list'
  onSearchChange,
  onCategoryChange,
  onTagChange,
  onDifficultyChange,
  onToggleFavorites,
  onSortChange,
  onToggleViewMode,
  onSelectRecipe,
  onToggleFavorite,
  onOpenNewRecipe
}) {
  // Analyze stock matches
  const aiRecMap = new Map();
  analyzeFridgeRecommendations(recipes, inventory).forEach(rec => {
    aiRecMap.set(rec.recipe.id, rec);
  });

  // Filter
  const filtered = recipes.filter(recipe => {
    return matchRecipe(recipe, searchQuery, {
      category: currentCategory,
      tag: currentTag,
      difficulty: currentDifficulty,
      onlyFavorites: onlyFavorites
    });
  });

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'recent') {
      return new Date(b.lastViewedAt || 0) - new Date(a.lastViewedAt || 0);
    } else if (sortBy === 'createdAt') {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    } else if (sortBy === 'time') {
      return (a.timeMinutes || 0) - (b.timeMinutes || 0);
    } else if (sortBy === 'match') {
      const scoreA = aiRecMap.get(a.id)?.score || 0;
      const scoreB = aiRecMap.get(b.id)?.score || 0;
      return scoreB - scoreA;
    } else if (sortBy === 'name') {
      return a.title.localeCompare(b.title, 'ja');
    }
    return 0;
  });

  container.innerHTML = `
    <div class="space-y-5 animate-fadeIn pb-12">
      <!-- Search & Main Filters Header -->
      <div class="space-y-3">
        <!-- Search Bar with Synonyms Note -->
        <div class="relative">
          <input
            id="recipe-search-input"
            type="text"
            value="${searchQuery || ''}"
            placeholder="レシピ名、材料、タグを検索 (例: たまねぎ, 鶏肉, 節約)..."
            class="w-full pl-11 pr-10 py-3 text-sm sm:text-base bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 shadow-sm"
          />
          <svg class="absolute left-4 top-3.5 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          ${searchQuery ? `
            <button id="recipe-search-clear" class="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm">
              ✕
            </button>
          ` : ''}
        </div>

        <!-- Category Horizontal Pills -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
          <button
            data-category="all"
            class="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              currentCategory === 'all'
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
            }"
          >
            🍽️ すべて (${recipes.length})
          </button>

          ${Categories.map(cat => {
            const count = recipes.filter(r => r.category === cat.id).length;
            const isCatActive = currentCategory === cat.id;
            return `
              <button
                data-category="${cat.id}"
                class="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                  isCatActive
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }"
              >
                ${cat.name} (${count})
              </button>
            `;
          }).join('')}
        </div>

        <!-- Tag Chips & Additional Filters Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-xs text-slate-400 font-medium mr-1">タグ:</span>
            ${PopularTags.slice(0, 6).map(tag => {
              const isTagActive = currentTag === tag;
              return `
                <button
                  data-tag="${tag}"
                  class="px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    isTagActive
                      ? 'bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-300 border border-orange-300 dark:border-orange-700 font-bold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }"
                >
                  #${tag}
                </button>
              `;
            }).join('')}
            ${currentTag && currentTag !== 'all' ? `
              <button id="tag-clear-btn" class="px-2 py-1 text-xs text-rose-500 font-bold hover:underline">
                解除 ✕
              </button>
            ` : ''}
          </div>

          <!-- Controls: Sort & Favorites & ViewMode -->
          <div class="flex items-center gap-2">
            <!-- Favorite Filter -->
            <button
              id="filter-favorite-toggle"
              class="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                onlyFavorites
                  ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
              }"
            >
              <span>★</span>
              <span>お気に入り</span>
            </button>

            <!-- Sort Dropdown -->
            <select
              id="recipe-sort-select"
              class="px-3 py-1.5 text-xs font-bold rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              <option value="recent" ${sortBy === 'recent' ? 'selected' : ''}>🕒 最近見た順</option>
              <option value="match" ${sortBy === 'match' ? 'selected' : ''}>🥕 在庫一致率順</option>
              <option value="time" ${sortBy === 'time' ? 'selected' : ''}>⚡ 所要時間が短い順</option>
              <option value="createdAt" ${sortBy === 'createdAt' ? 'selected' : ''}>📅 登録日順</option>
              <option value="name" ${sortBy === 'name' ? 'selected' : ''}>🔤 名前順</option>
            </select>

            <!-- View Mode Toggle -->
            <button
              id="btn-toggle-view"
              class="p-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
              title="${viewMode === 'grid' ? 'リスト表示へ' : 'グリッド表示へ'}"
            >
              ${viewMode === 'grid' ? `
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ` : `
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              `}
            </button>
          </div>
        </div>
      </div>

      <!-- Results Count -->
      <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
        <span>該当 <strong class="text-slate-900 dark:text-white font-mono text-sm">${sorted.length}</strong> 件</span>
        ${searchQuery ? `<span class="italic">「${searchQuery}」の検索結果 (同義語・ひらがな/カタカナ対応)</span>` : ''}
      </div>

      <!-- Recipe Cards Display -->
      ${sorted.length === 0 ? `
        <!-- Empty State with Action (Rule 48) -->
        <div class="p-12 text-center rounded-3xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
          <div class="w-16 h-16 mx-auto rounded-3xl bg-orange-100 dark:bg-orange-950/60 text-orange-500 flex items-center justify-center text-3xl">
            🍳
          </div>
          <div>
            <h4 class="text-base font-bold text-slate-800 dark:text-slate-100">条件に合うレシピが見つかりませんでした</h4>
            <p class="text-xs text-slate-400 mt-1">検索条件を変更するか、新しいレシピを登録してみましょう！</p>
          </div>
          <button
            id="empty-add-recipe-btn"
            class="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-sm shadow-md transition-all transform active:scale-95"
          >
            ＋ 新しいレシピを追加
          </button>
        </div>
      ` : viewMode === 'grid' ? `
        <!-- Grid View -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          ${sorted.map(recipe => {
            const aiData = aiRecMap.get(recipe.id);
            const diffInfo = Difficulties.find(d => d.id === recipe.difficulty);

            return `
              <div
                data-recipe-card-id="${recipe.id}"
                class="group flex flex-col justify-between rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-xl hover:border-orange-300 dark:hover:border-orange-700 transition-all cursor-pointer overflow-hidden transform hover:-translate-y-1"
              >
                <!-- Thumbnail Area -->
                <div class="relative h-44 bg-slate-100 dark:bg-slate-700 overflow-hidden">
                  <img
                    src="${recipe.imageUrl || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600'}"
                    alt="${recipe.title}"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <!-- Favorite Toggle Button -->
                  <button
                    data-favorite-recipe-id="${recipe.id}"
                    class="absolute top-2.5 right-2.5 w-9 h-9 rounded-2xl backdrop-blur-md flex items-center justify-center transition-all ${
                      recipe.isFavorite
                        ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30'
                        : 'bg-black/40 text-white/80 hover:bg-black/60'
                    }"
                    title="${recipe.isFavorite ? 'お気に入り解除' : 'お気に入り登録'}"
                  >
                    <span class="text-base">${recipe.isFavorite ? '★' : '☆'}</span>
                  </button>

                  <!-- In-Fridge Match Badge -->
                  ${aiData && aiData.tier === 1 ? `
                    <div class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-[11px] font-bold shadow-md">
                      ✨ 家の材料で作れる
                    </div>
                  ` : aiData && aiData.tier === 2 ? `
                    <div class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-xl bg-sky-600 text-white text-[11px] font-bold shadow-md">
                      🛒 あと${aiData.missingIngredients.length}品
                    </div>
                  ` : ''}

                  <!-- Time & Difficulty Pill -->
                  <div class="absolute bottom-2.5 left-2.5 flex items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded-lg bg-black/60 text-white text-[11px] font-medium backdrop-blur-sm">
                      ⏱️ ${recipe.timeMinutes}分
                    </span>
                    <span class="px-2 py-0.5 rounded-lg bg-black/60 text-white text-[11px] font-medium backdrop-blur-sm">
                      ${diffInfo ? diffInfo.name.split(' ')[0] : '初級'}
                    </span>
                  </div>
                </div>

                <!-- Info Area -->
                <div class="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 class="font-bold text-sm sm:text-base text-slate-900 dark:text-white line-clamp-1 group-hover:text-orange-600 transition-colors">
                      ${recipe.title}
                    </h3>

                    <!-- Tags -->
                    <div class="flex flex-wrap gap-1 mt-2">
                      ${(recipe.tags || []).slice(0, 3).map(t => `
                        <span class="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300">
                          #${t}
                        </span>
                      `).join('')}
                    </div>
                  </div>

                  <!-- Ingredients & Action Footer -->
                  <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>${recipe.ingredients?.length || 0} 品の材料</span>
                    <span class="text-orange-600 dark:text-orange-400 font-bold group-hover:translate-x-0.5 transition-transform">
                      詳しく見る →
                    </span>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <!-- List View -->
        <div class="space-y-3">
          ${sorted.map(recipe => {
            const aiData = aiRecMap.get(recipe.id);
            return `
              <div
                data-recipe-card-id="${recipe.id}"
                class="group flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md hover:border-orange-300 dark:hover:border-orange-700 transition-all cursor-pointer"
              >
                <div class="flex items-center gap-3.5">
                  <img
                    src="${recipe.imageUrl || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=200'}"
                    alt="${recipe.title}"
                    class="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                    loading="lazy"
                  />
                  <div>
                    <div class="flex items-center gap-2">
                      <h3 class="font-bold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-orange-600 transition-colors">
                        ${recipe.title}
                      </h3>
                      ${aiData && aiData.tier === 1 ? `
                        <span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 text-[10px] font-bold">家で作れる</span>
                      ` : ''}
                    </div>

                    <div class="flex items-center gap-3 text-xs text-slate-400 mt-1">
                      <span>⏱️ ${recipe.timeMinutes}分</span>
                      <span>•</span>
                      <span>${recipe.ingredients?.length || 0}材料</span>
                      <span>•</span>
                      <span>${(recipe.tags || []).slice(0, 2).map(t => `#${t}`).join(' ')}</span>
                    </div>
                  </div>
                </div>

                <div class="flex items-center gap-3">
                  <button
                    data-favorite-recipe-id="${recipe.id}"
                    class="p-2 rounded-xl text-lg ${recipe.isFavorite ? 'text-amber-500' : 'text-slate-300 hover:text-slate-500'}"
                  >
                    ${recipe.isFavorite ? '★' : '☆'}
                  </button>
                  <span class="text-slate-400 group-hover:text-orange-500 font-bold text-sm">→</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;

  // Bind Events
  const searchInput = container.querySelector('#recipe-search-input');
  if (searchInput) {
    searchInput.oninput = (e) => onSearchChange(e.target.value);
  }

  const searchClear = container.querySelector('#recipe-search-clear');
  if (searchClear) {
    searchClear.onclick = () => onSearchChange('');
  }

  container.querySelectorAll('button[data-category]').forEach(btn => {
    btn.onclick = () => {
      const cat = btn.getAttribute('data-category');
      onCategoryChange(cat);
    };
  });

  container.querySelectorAll('button[data-tag]').forEach(btn => {
    btn.onclick = () => {
      const tag = btn.getAttribute('data-tag');
      onTagChange(currentTag === tag ? 'all' : tag);
    };
  });

  const tagClearBtn = container.querySelector('#tag-clear-btn');
  if (tagClearBtn) {
    tagClearBtn.onclick = () => onTagChange('all');
  }

  const favToggle = container.querySelector('#filter-favorite-toggle');
  if (favToggle) {
    favToggle.onclick = onToggleFavorites;
  }

  const sortSelect = container.querySelector('#recipe-sort-select');
  if (sortSelect) {
    sortSelect.onchange = (e) => onSortChange(e.target.value);
  }

  const toggleViewBtn = container.querySelector('#btn-toggle-view');
  if (toggleViewBtn) {
    toggleViewBtn.onclick = onToggleViewMode;
  }

  container.querySelectorAll('[data-recipe-card-id]').forEach(el => {
    el.onclick = (e) => {
      // ignore if clicked on favorite button
      if (e.target.closest('[data-favorite-recipe-id]')) return;
      const id = el.getAttribute('data-recipe-card-id');
      onSelectRecipe(id);
    };
  });

  container.querySelectorAll('[data-favorite-recipe-id]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-favorite-recipe-id');
      onToggleFavorite(id);
    };
  });

  const emptyAddBtn = container.querySelector('#empty-add-recipe-btn');
  if (emptyAddBtn) {
    emptyAddBtn.onclick = onOpenNewRecipe;
  }
}
