/**
 * Recipe Detail View Component (Master Ver.6)
 * Hero banner, Dynamic Serving Scaler, Stock check & Shopping list integration,
 * Steps with inline timers, Tips, Notes, Nutrition, and "料理開始" focus mode launcher.
 */

import { scaleAmount, formatAmountDisplay } from '../services/unitConverter.js';
import { Categories, Difficulties } from '../types.js';
import { getSynonyms } from '../services/searchNormalizer.js';
import { timerManager } from './GlobalTimerBar.js';
import { showToast } from './Toast.js';

export function renderRecipeDetailView(container, {
  recipe,
  inventory,
  servings,
  onServingsChange,
  onBack,
  onStartCooking,
  onToggleFavorite,
  onAddToShopping,
  onEditRecipe,
  onDeleteRecipe
}) {
  if (!recipe) {
    container.innerHTML = `<div class="p-8 text-center text-slate-400">レシピが見つかりませんでした</div>`;
    return;
  }

  const currentServings = servings || recipe.servings || 2;
  const categoryInfo = Categories.find(c => c.id === recipe.category);
  const diffInfo = Difficulties.find(d => d.id === recipe.difficulty);

  // Check inventory matching for each ingredient
  const ingredientStatuses = (recipe.ingredients || []).map(ing => {
    const scaledQty = scaleAmount(ing.amount, recipe.servings || 2, currentServings);
    const searchTerms = getSynonyms(ing.normalizedName || ing.name);

    const stockItem = inventory.find(inv => {
      const invTerms = getSynonyms(inv.normalizedName || inv.name);
      return searchTerms.some(st => invTerms.includes(st)) && Number(inv.quantity) > 0;
    });

    const hasStock = !!stockItem;
    const stockQty = stockItem ? Number(stockItem.quantity) : 0;
    const isSufficient = stockQty >= Number(scaledQty || 0);
    const neededToBuy = Math.max(0, Number(scaledQty || 1) - stockQty);

    return {
      ...ing,
      scaledAmount: scaledQty,
      hasStock,
      stockItem,
      stockQty,
      isSufficient,
      neededToBuy
    };
  });

  const totalIngredients = ingredientStatuses.length;
  const inStockCount = ingredientStatuses.filter(i => i.hasStock).length;
  const isFullyInStock = inStockCount === totalIngredients && totalIngredients > 0;

  container.innerHTML = `
    <div class="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-20">
      <!-- Top Navigation & Actions Bar -->
      <div class="flex items-center justify-between gap-3">
        <button
          id="detail-btn-back"
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <span>←</span>
          <span>レシピ一覧へ</span>
        </button>

        <div class="flex items-center gap-2">
          <!-- Favorite Toggle -->
          <button
            id="detail-btn-favorite"
            class="p-2.5 rounded-xl border transition-all ${
              recipe.isFavorite
                ? 'bg-amber-500 text-white border-amber-600 shadow-md shadow-amber-500/20'
                : 'bg-white dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 hover:text-amber-500'
            }"
            title="${recipe.isFavorite ? 'お気に入り解除' : 'お気に入り登録'}"
          >
            <span class="text-base">${recipe.isFavorite ? '★' : '☆'}</span>
          </button>

          <!-- Edit Recipe -->
          <button
            id="detail-btn-edit"
            class="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-colors"
            title="レシピを編集"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>

          <!-- Delete Recipe -->
          <button
            id="detail-btn-delete"
            class="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            title="レシピを削除"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Hero Header & Banner -->
      <div class="relative rounded-3xl overflow-hidden bg-slate-900 text-white shadow-xl">
        <div class="h-64 sm:h-80 w-full relative">
          <img
            src="${recipe.imageUrl || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=1000'}"
            alt="${recipe.title}"
            class="w-full h-full object-cover opacity-80"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/50 to-transparent"></div>
        </div>

        <div class="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
          <div class="flex flex-wrap items-center gap-2 mb-2">
            <span class="px-2.5 py-1 rounded-xl bg-orange-500 text-white text-xs font-bold shadow-md">
              ${categoryInfo ? categoryInfo.name : '料理'}
            </span>
            <span class="px-2.5 py-1 rounded-xl bg-black/60 backdrop-blur-md text-xs font-medium border border-white/10">
              ⏱️ ${recipe.timeMinutes}分
            </span>
            <span class="px-2.5 py-1 rounded-xl bg-black/60 backdrop-blur-md text-xs font-medium border border-white/10">
              ${diffInfo ? diffInfo.name : '初級'}
            </span>
          </div>

          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
            ${recipe.title}
          </h2>

          <div class="flex flex-wrap gap-1.5 mt-3">
            ${(recipe.tags || []).map(t => `
              <span class="text-xs px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-md text-slate-100">
                #${t}
              </span>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Primary Action Buttons (Giant Cooking Mode & Shopping List) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <button
          id="detail-btn-start-cooking"
          class="flex items-center justify-center gap-3 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-black text-base sm:text-lg shadow-xl shadow-orange-500/25 transition-all transform active:scale-98"
        >
          <span class="text-2xl">👨‍🍳</span>
          <span>料理開始 (集中モード)</span>
        </button>

        <button
          id="detail-btn-add-all-shopping"
          class="flex items-center justify-center gap-2.5 p-4 rounded-2xl bg-white dark:bg-slate-800 border-2 border-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/30 text-sky-600 dark:text-sky-400 font-bold text-sm sm:text-base shadow-sm transition-all active:scale-98"
        >
          <span class="text-xl">🛒</span>
          <span>不足食材を買い物リストへ追加</span>
        </button>
      </div>

      <!-- Serving Scaler Bar (Master Ver.6 Rule 16) -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <div>
          <div class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>👥 人数・分量の調整</span>
            <span class="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 font-normal">
              自動計算 (元レシピ: ${recipe.servings || 2}人前)
            </span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">人数に合わせて材料の分量を動的にスケールします</p>
        </div>

        <!-- Stepper -->
        <div class="flex items-center gap-3 bg-slate-100 dark:bg-slate-700/60 p-1.5 rounded-2xl">
          <button
            id="scaler-btn-minus"
            class="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-lg flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shadow-sm disabled:opacity-40"
            ${currentServings <= 1 ? 'disabled' : ''}
          >
            -
          </button>
          <span class="font-black text-base text-slate-900 dark:text-white px-3 font-mono">
            ${currentServings} <span class="text-xs font-normal">人前</span>
          </span>
          <button
            id="scaler-btn-plus"
            class="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-lg flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shadow-sm disabled:opacity-40"
            ${currentServings >= 10 ? 'disabled' : ''}
          >
            +
          </button>
        </div>
      </div>

      <!-- Two Column Layout: Ingredients vs Steps -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Ingredients Section (5 Cols) -->
        <div class="lg:col-span-5 space-y-4">
          <div class="p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-2">
                <span class="text-lg">🥕</span>
                <h3 class="font-bold text-base text-slate-900 dark:text-white">材料一覧</h3>
              </div>
              <span class="text-xs font-bold px-2 py-0.5 rounded-md ${
                isFullyInStock 
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300' 
                  : 'bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-300'
              }">
                在庫一致: ${inStockCount}/${totalIngredients}
              </span>
            </div>

            <!-- Ingredient Items -->
            <div class="divide-y divide-slate-100 dark:divide-slate-700/60">
              ${ingredientStatuses.map((ing, idx) => `
                <div class="py-2.5 flex items-center justify-between text-xs sm:text-sm">
                  <div class="flex items-center gap-2">
                    <input
                      type="checkbox"
                      data-ing-idx="${idx}"
                      id="ing-chk-${idx}"
                      class="w-4 h-4 text-orange-500 rounded border-slate-300 dark:border-slate-600 focus:ring-orange-400"
                      ${!ing.hasStock ? 'checked' : ''}
                    />
                    <label for="ing-chk-${idx}" class="font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
                      ${ing.name}
                    </label>
                  </div>

                  <div class="flex items-center gap-2">
                    <span class="font-mono font-bold text-slate-900 dark:text-white">
                      ${formatAmountDisplay(ing.scaledAmount, ing.unit)}
                    </span>
                    ${ing.hasStock ? `
                      <span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" title="在庫: ${ing.stockQty}${ing.unit || ''}">
                        在庫あり
                      </span>
                    ` : `
                      <span class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                        在庫なし
                      </span>
                    `}
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
              <span class="text-[11px] text-slate-400">☑ の材料を買い物リストへ</span>
              <button
                id="btn-add-selected-shopping"
                class="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1"
              >
                <span>選択分を追加</span>
                <span>→</span>
              </button>
            </div>
          </div>

          <!-- Nutrition Info (if present) -->
          ${recipe.nutrition ? `
            <div class="p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
              <div class="flex items-center gap-2 mb-3">
                <span class="text-base">📊</span>
                <h4 class="font-bold text-sm text-slate-900 dark:text-white">栄養情報 (1人前目安)</h4>
              </div>
              <div class="grid grid-cols-4 gap-2 text-center">
                <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                  <div class="text-[10px] text-slate-400">カロリー</div>
                  <div class="text-xs sm:text-sm font-bold font-mono text-slate-900 dark:text-white">${recipe.nutrition.calories || 0} kcal</div>
                </div>
                <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                  <div class="text-[10px] text-slate-400">たんぱく質</div>
                  <div class="text-xs sm:text-sm font-bold font-mono text-slate-900 dark:text-white">${recipe.nutrition.protein || 0}g</div>
                </div>
                <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                  <div class="text-[10px] text-slate-400">脂質</div>
                  <div class="text-xs sm:text-sm font-bold font-mono text-slate-900 dark:text-white">${recipe.nutrition.fat || 0}g</div>
                </div>
                <div class="p-2 rounded-xl bg-slate-50 dark:bg-slate-700/50">
                  <div class="text-[10px] text-slate-400">炭水化物</div>
                  <div class="text-xs sm:text-sm font-bold font-mono text-slate-900 dark:text-white">${recipe.nutrition.carbs || 0}g</div>
                </div>
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Steps Section (7 Cols) -->
        <div class="lg:col-span-7 space-y-4">
          <div class="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-2">
                <span class="text-lg">📋</span>
                <h3 class="font-bold text-base text-slate-900 dark:text-white">作り方・手順</h3>
              </div>
              <span class="text-xs text-slate-400">全 ${(recipe.steps || []).length} ステップ</span>
            </div>

            <div class="space-y-4">
              ${(recipe.steps || []).map((step, idx) => `
                <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700/60 space-y-2">
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex items-center gap-2.5">
                      <span class="flex-shrink-0 w-6 h-6 rounded-full bg-orange-500 text-white font-bold text-xs flex items-center justify-center font-mono">
                        ${idx + 1}
                      </span>
                      <span class="text-xs font-bold text-slate-500 dark:text-slate-400">STEP ${idx + 1}</span>
                    </div>

                    ${step.timerSeconds > 0 ? `
                      <button
                        data-step-timer-label="${recipe.title} (STEP ${idx + 1})"
                        data-step-timer-sec="${step.timerSeconds}"
                        class="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-100 dark:bg-orange-950/80 hover:bg-orange-200 text-orange-700 dark:text-orange-300 text-xs font-bold border border-orange-200 dark:border-orange-800 transition-colors shadow-sm"
                      >
                        <span>⏱️</span>
                        <span>${Math.floor(step.timerSeconds / 60)}分タイマー</span>
                      </button>
                    ` : ''}
                  </div>

                  <p class="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium pl-8">
                    ${step.instruction}
                  </p>

                  ${step.tips ? `
                    <div class="ml-8 mt-1 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-[11px] text-amber-800 dark:text-amber-200">
                      <span class="font-bold">💡 コツ:</span> ${step.tips}
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Tips & Notes Section -->
          ${(recipe.tips || recipe.notes) ? `
            <div class="p-5 rounded-3xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40 text-xs sm:text-sm space-y-2">
              <div class="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200">
                <span>✨ 料理のポイント & メモ</span>
              </div>
              ${recipe.tips ? `<p class="text-amber-800 dark:text-amber-300 leading-relaxed"><strong class="font-semibold">コツ:</strong> ${recipe.tips}</p>` : ''}
              ${recipe.notes ? `<p class="text-amber-800 dark:text-amber-300 leading-relaxed"><strong class="font-semibold">メモ:</strong> ${recipe.notes}</p>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;

  // Bind Events
  const btnBack = container.querySelector('#detail-btn-back');
  if (btnBack) btnBack.onclick = onBack;

  const btnFav = container.querySelector('#detail-btn-favorite');
  if (btnFav) btnFav.onclick = () => onToggleFavorite(recipe.id);

  const btnEdit = container.querySelector('#detail-btn-edit');
  if (btnEdit) btnEdit.onclick = () => onEditRecipe(recipe);

  const btnDelete = container.querySelector('#detail-btn-delete');
  if (btnDelete) {
    btnDelete.onclick = () => {
      if (confirm(`「${recipe.title}」を削除しますか？`)) {
        onDeleteRecipe(recipe.id);
      }
    };
  }

  const btnStartCooking = container.querySelector('#detail-btn-start-cooking');
  if (btnStartCooking) btnStartCooking.onclick = () => onStartCooking(recipe, currentServings);

  // Scaler
  const btnMinus = container.querySelector('#scaler-btn-minus');
  if (btnMinus) {
    btnMinus.onclick = () => {
      if (currentServings > 1) onServingsChange(currentServings - 1);
    };
  }

  const btnPlus = container.querySelector('#scaler-btn-plus');
  if (btnPlus) {
    btnPlus.onclick = () => {
      if (currentServings < 10) onServingsChange(currentServings + 1);
    };
  }

  // Step timer triggers
  container.querySelectorAll('button[data-step-timer-sec]').forEach(btn => {
    btn.onclick = () => {
      const label = btn.getAttribute('data-step-timer-label');
      const sec = Number(btn.getAttribute('data-step-timer-sec'));
      timerManager.startTimer(label, sec);
    };
  });

  // Add to shopping handlers
  const handleAddToShoppingList = (onlySelected = false) => {
    const itemsToAdd = [];
    ingredientStatuses.forEach((ing, idx) => {
      const chk = container.querySelector(`#ing-chk-${idx}`);
      if (!onlySelected || (chk && chk.checked)) {
        itemsToAdd.push({
          name: ing.name,
          quantity: ing.scaledAmount || 1,
          unit: ing.unit || '',
          recipeId: recipe.id,
          recipeTitle: recipe.title,
          memo: ing.hasStock ? `手持ち在庫あり(${ing.stockQty}${ing.unit || ''})` : '買い足し'
        });
      }
    });

    if (itemsToAdd.length === 0) {
      showToast('追加する材料が選択されていません', 'warning');
      return;
    }

    onAddToShopping(itemsToAdd);
  };

  const btnAddAll = container.querySelector('#detail-btn-add-all-shopping');
  if (btnAddAll) {
    btnAddAll.onclick = () => handleAddToShoppingList(false);
  }

  const btnAddSelected = container.querySelector('#btn-add-selected-shopping');
  if (btnAddSelected) {
    btnAddSelected.onclick = () => handleAddToShoppingList(true);
  }
}
