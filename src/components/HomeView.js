/**
 * Home Dashboard View (Master Ver.6)
 * "アプリを開いた瞬間に必要な情報が分かる"
 * Today's Date, In-Fridge AI Recommendations, Expiration Alerts, Quick Shopping, Recent & Favorites.
 */

import { getExpirationUrgency, analyzeFridgeRecommendations } from '../services/aiRecommendation.js';
import { Categories } from '../types.js';

export function renderHomeView(container, { recipes, inventory, shopping, onSelectRecipe, onSelectTab, onStartCooking }) {
  const todayStr = new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

  // 1. Analyze expiring inventory
  const expiringItems = inventory
    .map(item => ({ ...item, urgency: getExpirationUrgency(item.expireDate) }))
    .filter(item => item.urgency.level === 'expired' || item.urgency.level === 'today' || item.urgency.level === 'urgent')
    .sort((a, b) => (a.urgency.days || 0) - (b.urgency.days || 0));

  // 2. AI In-Fridge Recommendations
  const aiRecs = analyzeFridgeRecommendations(recipes, inventory);
  const topAiRecs = aiRecs.slice(0, 3);

  // 3. Unchecked shopping items
  const uncheckedShopping = shopping.filter(i => !i.isChecked);

  // 4. Favorites & Recently viewed
  const favoriteRecipes = recipes.filter(r => r.isFavorite);
  const recentRecipes = [...recipes].sort((a, b) => new Date(b.lastViewedAt || 0) - new Date(a.lastViewedAt || 0)).slice(0, 4);

  container.innerHTML = `
    <div class="space-y-6 sm:space-y-8 animate-fadeIn pb-12">
      <!-- Top Welcome Banner -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 text-white shadow-xl shadow-orange-500/15">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold text-orange-100 uppercase tracking-wider">
            <span>📅 今日</span>
            <span>•</span>
            <span>${todayStr}</span>
          </div>
          <h2 class="text-xl sm:text-2xl font-black mt-1 tracking-tight">
            今日のごはん、何にしますか？
          </h2>
          <p class="text-xs sm:text-sm text-orange-100 mt-1 max-w-lg">
            冷蔵庫の食材と賞味期限に合わせて、AIが最適なレシピを提案しています。
          </p>
        </div>

        <div class="flex items-center gap-2.5">
          <button
            id="home-btn-view-recipes"
            class="px-4 py-2.5 rounded-2xl bg-white text-orange-600 hover:bg-orange-50 text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95"
          >
            📖 レシピを探す
          </button>
        </div>
      </div>

      <!-- Expiration Urgency Alert Banner (if any) -->
      ${expiringItems.length > 0 ? `
        <div class="p-4 sm:p-5 rounded-3xl bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 shadow-sm">
          <div class="flex items-center justify-between gap-2 mb-3">
            <div class="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-bold text-sm">
              <span class="flex h-2.5 w-2.5 rounded-full bg-rose-500 animate-ping"></span>
              <span>⚠️ 賞味期限が近い食材 (${expiringItems.length}件)</span>
            </div>
            <button id="home-goto-inventory" class="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline">
              冷蔵庫を見る →
            </button>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            ${expiringItems.map(item => `
              <div class="p-3 rounded-2xl bg-white dark:bg-slate-800/80 border border-rose-100 dark:border-rose-900/40 shadow-sm flex items-center justify-between">
                <div>
                  <div class="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-100">${item.name}</div>
                  <div class="text-[11px] text-slate-500 dark:text-slate-400">${item.quantity} ${item.unit}</div>
                </div>
                <span class="text-[10px] font-bold px-2 py-1 rounded-lg border ${item.urgency.badgeClass}">
                  ${item.urgency.text}
                </span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- AI In-Fridge Recommendations -->
      <div>
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2">
            <div class="p-1.5 rounded-xl bg-orange-500/10 text-orange-500 dark:bg-orange-500/20">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                冷蔵庫の食材で作れるおすすめ
              </h3>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                賞味期限・手持ち在庫からAIが優先順位を判定
              </p>
            </div>
          </div>
          <button id="home-btn-all-ai" class="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline">
            すべて見る →
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${topAiRecs.map(rec => {
            const { recipe, badgeText, badgeColor, reason, matchRate } = rec;
            return `
              <div
                data-recipe-id="${recipe.id}"
                class="group flex flex-col justify-between p-4 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-xl hover:border-orange-300 dark:hover:border-orange-700 transition-all cursor-pointer transform hover:-translate-y-1"
              >
                <div>
                  <div class="relative h-36 rounded-2xl overflow-hidden mb-3 bg-slate-100 dark:bg-slate-700">
                    <img
                      src="${recipe.imageUrl || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=500'}"
                      alt="${recipe.title}"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <div class="absolute top-2 left-2 px-2.5 py-1 rounded-xl text-[11px] font-bold backdrop-blur-md shadow-md ${
                      badgeColor === 'emerald' ? 'bg-emerald-600/90 text-white' :
                      badgeColor === 'blue' ? 'bg-sky-600/90 text-white' :
                      'bg-slate-800/80 text-white'
                    }">
                      ${badgeText}
                    </div>

                    <div class="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-black/60 text-white text-[10px] font-medium backdrop-blur-sm">
                      ⏱️ ${recipe.timeMinutes}分
                    </div>
                  </div>

                  <h4 class="font-bold text-sm sm:text-base text-slate-900 dark:text-white line-clamp-1 group-hover:text-orange-600 transition-colors">
                    ${recipe.title}
                  </h4>

                  <div class="mt-2 p-2.5 rounded-xl bg-orange-50/60 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900/30 text-[11px] text-orange-900 dark:text-orange-200 leading-snug">
                    <span class="font-bold">💡 AI理由:</span> ${reason}
                  </div>
                </div>

                <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs">
                  <div class="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <span>在庫一致率</span>
                    <span class="font-bold font-mono text-emerald-600 dark:text-emerald-400">${matchRate}%</span>
                  </div>
                  <span class="text-orange-600 dark:text-orange-400 font-bold group-hover:translate-x-0.5 transition-transform">
                    詳細を見る →
                  </span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Two-Column Grid: Shopping List Summary & Recent Recipes -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Quick Shopping List -->
        <div class="p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <div class="p-1.5 rounded-xl bg-sky-500/10 text-sky-500 dark:bg-sky-500/20">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17" />
                  </svg>
                </div>
                <h3 class="font-bold text-base text-slate-900 dark:text-white">
                  買い物リスト (未購入 ${uncheckedShopping.length}件)
                </h3>
              </div>
              <button id="home-goto-shopping" class="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline">
                買い物画面へ →
              </button>
            </div>

            ${uncheckedShopping.length === 0 ? `
              <div class="py-8 text-center text-xs text-slate-400">
                🎉 すべて購入済みです！
              </div>
            ` : `
              <div class="space-y-2 mt-2">
                ${uncheckedShopping.slice(0, 4).map(item => `
                  <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                    <div class="flex items-center gap-2.5">
                      <span class="w-2 h-2 rounded-full bg-sky-500"></span>
                      <span class="text-xs font-bold text-slate-800 dark:text-slate-100">${item.name}</span>
                      <span class="text-[11px] text-slate-400 font-mono">${item.quantity} ${item.unit || ''}</span>
                    </div>
                    ${item.recipeTitle ? `
                      <span class="text-[10px] text-slate-400 truncate max-w-[120px]" title="${item.recipeTitle}">
                        ${item.recipeTitle}
                      </span>
                    ` : ''}
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 text-right">
            <button id="home-btn-quick-shopping-view" class="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline">
              買い物リストを開く
            </button>
          </div>
        </div>

        <!-- Recent & Favorite Recipes -->
        <div class="p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <div class="p-1.5 rounded-xl bg-amber-500/10 text-amber-500 dark:bg-amber-500/20">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 class="font-bold text-base text-slate-900 dark:text-white">
                  最近見たレシピ
                </h3>
              </div>
              <button id="home-goto-recipes" class="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline">
                全レシピ →
              </button>
            </div>

            <div class="space-y-2 mt-2">
              ${recentRecipes.map(recipe => `
                <div
                  data-recipe-id="${recipe.id}"
                  class="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 hover:bg-orange-50/50 dark:hover:bg-orange-950/20 transition-all cursor-pointer group"
                >
                  <div class="flex items-center gap-3">
                    <img
                      src="${recipe.imageUrl || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=120'}"
                      class="w-11 h-11 rounded-xl object-cover"
                      loading="lazy"
                    />
                    <div>
                      <div class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-orange-600 transition-colors">
                        ${recipe.title}
                      </div>
                      <div class="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>⏱️ ${recipe.timeMinutes}分</span>
                        <span>•</span>
                        <span>${recipe.ingredients?.length || 0}材料</span>
                      </div>
                    </div>
                  </div>

                  <div class="flex items-center gap-2">
                    ${recipe.isFavorite ? '<span class="text-amber-500 text-sm">★</span>' : ''}
                    <span class="text-slate-400 group-hover:text-orange-500 text-xs font-bold">→</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Bind Events
  container.querySelectorAll('[data-recipe-id]').forEach(el => {
    el.onclick = () => {
      const id = el.getAttribute('data-recipe-id');
      onSelectRecipe(id);
    };
  });

  const btnViewRecipes = container.querySelector('#home-btn-view-recipes');
  if (btnViewRecipes) btnViewRecipes.onclick = () => onSelectTab('recipes');

  const gotoInventory = container.querySelector('#home-goto-inventory');
  if (gotoInventory) gotoInventory.onclick = () => onSelectTab('inventory');

  const gotoShopping = container.querySelector('#home-goto-shopping');
  if (gotoShopping) gotoShopping.onclick = () => onSelectTab('shopping');

  const quickShoppingView = container.querySelector('#home-btn-quick-shopping-view');
  if (quickShoppingView) quickShoppingView.onclick = () => onSelectTab('shopping');

  const gotoRecipes = container.querySelector('#home-goto-recipes');
  if (gotoRecipes) gotoRecipes.onclick = () => onSelectTab('recipes');

  const btnAllAi = container.querySelector('#home-btn-all-ai');
  if (btnAllAi) btnAllAi.onclick = () => onSelectTab('recipes');
}
