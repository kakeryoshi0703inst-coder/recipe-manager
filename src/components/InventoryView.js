/**
 * Inventory View Component (Master Ver.6)
 * Fridge / Veg / Freezer / Pantry tabs, Expiration urgency, Quick quantity adjuster, Add Item modal.
 */

import { StorageLocations } from '../types.js';
import { getExpirationUrgency } from '../services/aiRecommendation.js';
import { showToast } from './Toast.js';

export function renderInventoryView(container, {
  inventory,
  activeLocation,
  onLocationChange,
  onUpdateQuantity,
  onDeleteItem,
  onAddItem,
  onSearchRecipeWithIngredient
}) {
  // Filter by storage location
  const filtered = inventory.filter(item => {
    if (!activeLocation || activeLocation === 'all') return true;
    return item.location === activeLocation;
  });

  // Sort by expiration urgency (expired & closest first)
  const sorted = [...filtered].map(item => ({
    ...item,
    urgency: getExpirationUrgency(item.expireDate)
  })).sort((a, b) => (a.urgency.days ?? 999) - (b.urgency.days ?? 999));

  container.innerHTML = `
    <div class="space-y-6 animate-fadeIn pb-16">
      <!-- Top Title Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="p-3 rounded-2xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          </div>
          <div>
            <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">食材・冷蔵庫の在庫</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              合計: <strong class="text-emerald-600 dark:text-emerald-400 font-mono text-sm">${inventory.length}</strong> 品目
            </p>
          </div>
        </div>

        <button
          id="btn-open-add-inventory"
          class="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
        >
          <span>＋</span>
          <span>食材を登録する</span>
        </button>
      </div>

      <!-- Storage Location Tabs -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          data-inv-loc="all"
          class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
            activeLocation === 'all'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
          }"
        >
          ❄️ すべて (${inventory.length})
        </button>

        ${StorageLocations.map(loc => {
          const count = inventory.filter(i => i.location === loc.id).length;
          const isLocActive = activeLocation === loc.id;
          return `
            <button
              data-inv-loc="${loc.id}"
              class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                isLocActive
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }"
            >
              ${loc.name} (${count})
            </button>
          `;
        }).join('')}
      </div>

      <!-- Inventory Grid / List -->
      ${sorted.length === 0 ? `
        <div class="p-12 text-center rounded-3xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
          <div class="w-16 h-16 mx-auto rounded-3xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-500 flex items-center justify-center text-3xl">
            🥕
          </div>
          <div>
            <h4 class="text-base font-bold text-slate-800 dark:text-slate-100">この場所には食材がありません</h4>
            <p class="text-xs text-slate-400 mt-1">「食材を登録する」から在庫を追加してください。</p>
          </div>
        </div>
      ` : `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${sorted.map(item => {
            const locInfo = StorageLocations.find(l => l.id === item.location);

            return `
              <div
                class="p-4 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md transition-all space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <span class="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                        ${locInfo ? locInfo.name : '冷蔵室'}
                      </span>
                      <h3 class="font-bold text-base text-slate-900 dark:text-white mt-1">
                        ${item.name}
                      </h3>
                    </div>

                    <!-- Urgency Badge -->
                    <span class="text-xs font-bold px-2.5 py-1 rounded-xl border ${item.urgency.badgeClass}">
                      ${item.urgency.text}
                    </span>
                  </div>

                  <!-- Expiration Date text -->
                  <div class="text-xs text-slate-400 mt-1">
                    賞味期限: <strong class="font-mono text-slate-700 dark:text-slate-300">${item.expireDate || '未設定'}</strong>
                  </div>

                  ${item.memo ? `
                    <p class="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 p-2 rounded-xl mt-2">
                      💬 ${item.memo}
                    </p>
                  ` : ''}
                </div>

                <div class="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                  <!-- Stepper for Quantity -->
                  <div class="flex items-center gap-2 bg-slate-100 dark:bg-slate-700/60 p-1 rounded-xl">
                    <button
                      data-inv-minus="${item.id}"
                      class="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm flex items-center justify-center hover:bg-slate-200 transition-colors shadow-sm"
                    >
                      -
                    </button>
                    <span class="font-bold text-xs sm:text-sm font-mono px-1 text-slate-900 dark:text-white">
                      ${item.quantity} <span class="text-[11px] font-normal text-slate-400">${item.unit || ''}</span>
                    </span>
                    <button
                      data-inv-plus="${item.id}"
                      class="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm flex items-center justify-center hover:bg-slate-200 transition-colors shadow-sm"
                    >
                      +
                    </button>
                  </div>

                  <div class="flex items-center gap-2">
                    <button
                      data-inv-search-recipe="${item.name}"
                      class="text-xs text-orange-500 font-bold hover:underline"
                      title="この食材を使うレシピを検索"
                    >
                      レシピ検索
                    </button>
                    <button
                      data-inv-delete="${item.id}"
                      class="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors text-xs"
                      title="削除"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;

  // Handlers
  container.querySelectorAll('button[data-inv-loc]').forEach(btn => {
    btn.onclick = () => {
      const loc = btn.getAttribute('data-inv-loc');
      onLocationChange(loc);
    };
  });

  container.querySelectorAll('button[data-inv-plus]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-inv-plus');
      const item = inventory.find(i => i.id === id);
      if (item) onUpdateQuantity(id, Number(item.quantity) + 1);
    };
  });

  container.querySelectorAll('button[data-inv-minus]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-inv-minus');
      const item = inventory.find(i => i.id === id);
      if (item && Number(item.quantity) > 0) {
        onUpdateQuantity(id, Number(item.quantity) - 1);
      }
    };
  });

  container.querySelectorAll('button[data-inv-delete]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-inv-delete');
      onDeleteItem(id);
    };
  });

  container.querySelectorAll('button[data-inv-search-recipe]').forEach(btn => {
    btn.onclick = () => {
      const name = btn.getAttribute('data-inv-search-recipe');
      onSearchRecipeWithIngredient(name);
    };
  });

  const openAddBtn = container.querySelector('#btn-open-add-inventory');
  if (openAddBtn) {
    openAddBtn.onclick = () => showAddInventoryModal(onAddItem);
  }
}

function showAddInventoryModal(onAddItem) {
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn';
  
  const tomorrowStr = new Date(Date.now() + 24 * 60 * 60 * 1000 * 3).toISOString().split('T')[0];

  modal.innerHTML = `
    <div class="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-900 dark:text-white space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-bold text-base sm:text-lg flex items-center gap-2">
          <span>🥕</span>
          <span>食材の在庫登録</span>
        </h3>
        <button id="modal-close-btn" class="p-1 text-slate-400 hover:text-slate-600 text-lg">✕</button>
      </div>

      <form id="form-add-inv" class="space-y-3.5">
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">食材名 <span class="text-rose-500">*</span></label>
          <input id="inv-modal-name" type="text" placeholder="例: キャベツ, 豚バラ肉" required class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">数量</label>
            <input id="inv-modal-qty" type="number" min="0.1" step="0.1" value="1" class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 font-mono" />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">単位</label>
            <input id="inv-modal-unit" type="text" placeholder="個, g, 本, 丁" value="個" class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">保存場所</label>
            <select id="inv-modal-loc" class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500">
              ${StorageLocations.map(l => `<option value="${l.id}">${l.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">賞味期限</label>
            <input id="inv-modal-expire" type="date" value="${tomorrowStr}" class="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 font-mono" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">メモ</label>
          <input id="inv-modal-memo" type="text" placeholder="備考・保存状態など" class="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>

        <div class="flex items-center justify-end gap-2 pt-3">
          <button type="button" id="modal-cancel-btn" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            キャンセル
          </button>
          <button type="submit" class="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm shadow-md">
            登録する
          </button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const close = () => modal.remove();
  modal.querySelector('#modal-close-btn').onclick = close;
  modal.querySelector('#modal-cancel-btn').onclick = close;

  modal.querySelector('#form-add-inv').onsubmit = (e) => {
    e.preventDefault();
    const name = modal.querySelector('#inv-modal-name').value.trim();
    const qty = Number(modal.querySelector('#inv-modal-qty').value) || 1;
    const unit = modal.querySelector('#inv-modal-unit').value.trim();
    const loc = modal.querySelector('#inv-modal-loc').value;
    const expire = modal.querySelector('#inv-modal-expire').value;
    const memo = modal.querySelector('#inv-modal-memo').value.trim();

    onAddItem({
      name,
      quantity: qty,
      unit,
      location: loc,
      expireDate: expire,
      memo
    });
    showToast(`「${name}」を在庫に登録しました`, 'success');
    close();
  };
}
