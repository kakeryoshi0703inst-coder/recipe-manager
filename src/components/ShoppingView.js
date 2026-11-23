/**
 * Shopping List View Component (Master Ver.6)
 * Check state, Stock gap display, Store suggestion, Quick Add, Recipe traceability.
 */

import { showToast } from './Toast.js';

export function renderShoppingView(container, {
  shoppingItems,
  stores,
  onToggleCheck,
  onDeleteItem,
  onAddItem,
  onClearChecked,
  onSelectRecipe
}) {
  const uncheckedItems = shoppingItems.filter(i => !i.isChecked);
  const checkedItems = shoppingItems.filter(i => i.isChecked);

  container.innerHTML = `
    <div class="space-y-6 animate-fadeIn pb-16">
      <!-- Top Title & Stats Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="p-3 rounded-2xl bg-sky-500 text-white shadow-md shadow-sky-500/20">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <div>
            <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">買い物リスト</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              未購入: <strong class="text-sky-600 dark:text-sky-400 font-mono text-sm">${uncheckedItems.length}</strong> 件 / 購入済み: ${checkedItems.length} 件
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          ${checkedItems.length > 0 ? `
            <button
              id="btn-clear-checked"
              class="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 text-xs font-bold transition-colors"
            >
              購入済みを削除 (${checkedItems.length})
            </button>
          ` : ''}
        </div>
      </div>

      <!-- Quick Add Item Input -->
      <div class="p-4 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <form id="form-quick-add-shopping" class="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          <input
            id="shopping-input-name"
            type="text"
            placeholder="買うものを入力 (例: 牛乳, 卵, 豚肉)..."
            required
            class="flex-1 min-w-[180px] px-4 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-sky-500/50 outline-none text-slate-900 dark:text-white"
          />
          <input
            id="shopping-input-qty"
            type="text"
            placeholder="数量 (例: 1本)"
            class="w-28 px-3 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-sky-500/50 outline-none text-slate-900 dark:text-white font-mono"
          />
          <select
            id="shopping-select-store"
            class="px-3 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-sky-500/50 outline-none text-slate-900 dark:text-white"
          >
            <option value="">スーパー指定なし</option>
            ${stores.map(s => `<option value="${s.name}">${s.name}</option>`).join('')}
          </select>
          <button
            type="submit"
            class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 whitespace-nowrap"
          >
            ＋ 追加
          </button>
        </form>
      </div>

      <!-- Shopping Items List -->
      ${shoppingItems.length === 0 ? `
        <div class="p-12 text-center rounded-3xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
          <div class="w-16 h-16 mx-auto rounded-3xl bg-sky-100 dark:bg-sky-950/60 text-sky-500 flex items-center justify-center text-3xl">
            🛒
          </div>
          <div>
            <h4 class="text-base font-bold text-slate-800 dark:text-slate-100">買い物リストは空です</h4>
            <p class="text-xs text-slate-400 mt-1">
              レシピ詳細の「買い物リストへ追加」を押すか、上の入力欄から食材を追加してください。
            </p>
          </div>
        </div>
      ` : `
        <div class="space-y-6">
          <!-- Unchecked List -->
          <div class="space-y-2.5">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
              未購入の商品 (${uncheckedItems.length})
            </h3>

            ${uncheckedItems.map(item => `
              <div
                class="flex items-center justify-between p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm hover:border-sky-300 dark:hover:border-sky-700 transition-all group"
              >
                <div class="flex items-center gap-3.5">
                  <input
                    type="checkbox"
                    data-shop-toggle="${item.id}"
                    class="w-5 h-5 rounded-lg border-slate-300 dark:border-slate-600 text-sky-600 focus:ring-sky-500 cursor-pointer"
                  />
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                        ${item.name}
                      </span>
                      <span class="font-mono text-xs font-bold text-sky-600 dark:text-sky-400 px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/60">
                        ${item.quantity} ${item.unit || ''}
                      </span>
                    </div>

                    <div class="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-400">
                      ${item.suggestedStore ? `
                        <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300">
                          🏪 ${item.suggestedStore}
                        </span>
                      ` : ''}
                      ${item.memo ? `<span>💬 ${item.memo}</span>` : ''}
                      ${item.recipeId ? `
                        <button
                          data-shop-goto-recipe="${item.recipeId}"
                          class="text-orange-500 hover:underline flex items-center gap-0.5 font-medium"
                        >
                          <span>📖 ${item.recipeTitle || '元レシピ'}</span>
                        </button>
                      ` : ''}
                    </div>
                  </div>
                </div>

                <button
                  data-shop-delete="${item.id}"
                  class="p-2 text-slate-300 hover:text-rose-500 text-sm transition-colors rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  title="削除"
                >
                  ✕
                </button>
              </div>
            `).join('')}
          </div>

          <!-- Checked List (Purchased) -->
          ${checkedItems.length > 0 ? `
            <div class="space-y-2.5 pt-4 border-t border-slate-200/80 dark:border-slate-800">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
                購入済み (${checkedItems.length})
              </h3>

              ${checkedItems.map(item => `
                <div
                  class="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/40 opacity-70 hover:opacity-100 transition-opacity"
                >
                  <div class="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked
                      data-shop-toggle="${item.id}"
                      class="w-5 h-5 rounded-lg text-emerald-500 focus:ring-emerald-400 cursor-pointer"
                    />
                    <div class="line-through text-slate-500 dark:text-slate-400 text-sm font-medium">
                      ${item.name} (${item.quantity} ${item.unit || ''})
                    </div>
                  </div>

                  <button
                    data-shop-delete="${item.id}"
                    class="p-1.5 text-slate-400 hover:text-rose-500 text-xs transition-colors"
                  >
                    ✕
                  </button>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `}
    </div>
  `;

  // Handlers
  container.querySelectorAll('input[data-shop-toggle]').forEach(chk => {
    chk.onchange = () => {
      const id = chk.getAttribute('data-shop-toggle');
      onToggleCheck(id);
    };
  });

  container.querySelectorAll('button[data-shop-delete]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-shop-delete');
      onDeleteItem(id);
    };
  });

  container.querySelectorAll('button[data-shop-goto-recipe]').forEach(btn => {
    btn.onclick = () => {
      const recId = btn.getAttribute('data-shop-goto-recipe');
      onSelectRecipe(recId);
    };
  });

  const clearBtn = container.querySelector('#btn-clear-checked');
  if (clearBtn) {
    clearBtn.onclick = onClearChecked;
  }

  const quickForm = container.querySelector('#form-quick-add-shopping');
  if (quickForm) {
    quickForm.onsubmit = (e) => {
      e.preventDefault();
      const nameInput = container.querySelector('#shopping-input-name');
      const qtyInput = container.querySelector('#shopping-input-qty');
      const storeSelect = container.querySelector('#shopping-select-store');

      if (!nameInput.value.trim()) return;

      onAddItem({
        name: nameInput.value.trim(),
        quantity: qtyInput.value.trim() || 1,
        unit: '',
        suggestedStore: storeSelect.value || '',
        isChecked: false
      });

      nameInput.value = '';
      qtyInput.value = '';
      showToast('買い物リストに追加しました', 'success');
    };
  }
}
