/**
 * Supermarket Price Comparison View (Master Ver.6)
 * Compares store prices, normalizes unit prices (per 100g, per piece, per L),
 * highlights best price, and tracks registration dates.
 */

import { calculateUnitPrice } from '../services/unitConverter.js';
import { showToast } from './Toast.js';

export function renderPriceCompareView(container, {
  prices,
  stores,
  onAddPriceRecord,
  onAddStore
}) {
  container.innerHTML = `
    <div class="space-y-6 animate-fadeIn pb-16">
      <!-- Top Title Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="p-3 rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-500/20">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          </div>
          <div>
            <h2 class="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">スーパー価格比較</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              登録スーパー: ${stores.length}店舗 / 比較商品: ${prices.length}品目
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            id="btn-open-add-store"
            class="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 text-xs font-bold transition-colors"
          >
            ＋ スーパー追加
          </button>
          <button
            id="btn-open-add-price"
            class="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
          >
            ＋ 価格を記録する
          </button>
        </div>
      </div>

      <!-- Supermarket List Summary Badges -->
      <div class="flex flex-wrap gap-2">
        ${stores.map(st => `
          <div class="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm text-xs flex items-center gap-2">
            <span class="font-bold text-slate-800 dark:text-slate-200">🏪 ${st.name}</span>
            ${st.memo ? `<span class="text-[11px] text-slate-400">(${st.memo})</span>` : ''}
          </div>
        `).join('')}
      </div>

      <!-- Price Comparison Cards -->
      <div class="space-y-4">
        ${prices.map(item => {
          // Calculate unit prices for all store entries
          const analyzedStores = (item.storePrices || []).map(sp => {
            const store = stores.find(s => s.id === sp.storeId) || { name: '不明な店舗' };
            const unitPrice = calculateUnitPrice(sp.price, sp.capacity, sp.unit);
            return {
              ...sp,
              storeName: store.name,
              unitPrice
            };
          });

          // Find lowest unit price
          let lowest = null;
          analyzedStores.forEach(sp => {
            if (sp.unitPrice) {
              if (!lowest || sp.unitPrice.pricePerUnit < lowest.unitPrice.pricePerUnit) {
                lowest = sp;
              }
            }
          });

          return `
            <div class="p-5 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-bold text-base text-slate-900 dark:text-white">${item.productName}</h3>
                  <span class="text-xs text-slate-400">基準量: ${item.baseAmount || 1}${item.baseUnit || ''}</span>
                </div>

                ${lowest ? `
                  <div class="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-xs font-bold flex items-center gap-1.5 shadow-sm">
                    <span>👑 最安値:</span>
                    <span>${lowest.storeName} (${lowest.unitPrice.pricePerUnit}円/${lowest.unitPrice.unitLabel})</span>
                  </div>
                ` : ''}
              </div>

              <!-- Store Price Comparison Grid -->
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                ${analyzedStores.map(sp => {
                  const isLowest = lowest && sp.storeId === lowest.storeId;

                  return `
                    <div class="p-3.5 rounded-2xl border transition-all ${
                      isLowest
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 shadow-md ring-2 ring-emerald-500/20'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60'
                    }">
                      <div class="flex items-center justify-between">
                        <span class="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                          🏪 ${sp.storeName}
                        </span>
                        ${isLowest ? `
                          <span class="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-sm">
                            最安
                          </span>
                        ` : ''}
                      </div>

                      <div class="mt-2 flex items-baseline gap-1.5">
                        <span class="text-xl font-black font-mono text-slate-900 dark:text-white">
                          ¥${sp.price}
                        </span>
                        <span class="text-xs text-slate-400">
                          (${sp.capacity}${sp.unit})
                        </span>
                      </div>

                      <div class="mt-1 flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                        <span>単価:</span>
                        <span class="font-mono text-emerald-600 dark:text-emerald-400">
                          ${sp.unitPrice ? `¥${sp.unitPrice.pricePerUnit} / ${sp.unitPrice.unitLabel}` : '計算不可'}
                        </span>
                      </div>

                      <div class="mt-1 text-[10px] text-slate-400 text-right">
                        登録日: ${sp.date || '不明'}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  // Handlers
  const addStoreBtn = container.querySelector('#btn-open-add-store');
  if (addStoreBtn) {
    addStoreBtn.onclick = () => showAddStoreModal(onAddStore);
  }

  const addPriceBtn = container.querySelector('#btn-open-add-price');
  if (addPriceBtn) {
    addPriceBtn.onclick = () => showAddPriceModal(stores, onAddPriceRecord);
  }
}

function showAddStoreModal(onAddStore) {
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn';
  modal.innerHTML = `
    <div class="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-900 dark:text-white space-y-4">
      <h3 class="font-bold text-base sm:text-lg">🏪 スーパー・店舗の追加</h3>
      <form id="form-add-store" class="space-y-3">
        <div>
          <label class="block text-xs font-bold mb-1">店舗名 <span class="text-rose-500">*</span></label>
          <input id="store-modal-name" type="text" placeholder="例: OKストア, 業務スーパー" required class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border rounded-xl" />
        </div>
        <div>
          <label class="block text-xs font-bold mb-1">特徴・メモ</label>
          <input id="store-modal-memo" type="text" placeholder="例: 肉類が安い, 火曜市" class="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="store-cancel-btn" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-500">キャンセル</button>
          <button type="submit" class="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md">追加する</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);

  const close = () => modal.remove();
  modal.querySelector('#store-cancel-btn').onclick = close;
  modal.querySelector('#form-add-store').onsubmit = (e) => {
    e.preventDefault();
    const name = modal.querySelector('#store-modal-name').value.trim();
    const memo = modal.querySelector('#store-modal-memo').value.trim();
    onAddStore({ id: 'st_' + Date.now(), name, memo });
    showToast(`店舗「${name}」を追加しました`, 'success');
    close();
  };
}

function showAddPriceModal(stores, onAddPriceRecord) {
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn';
  const todayStr = new Date().toISOString().split('T')[0];

  modal.innerHTML = `
    <div class="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-900 dark:text-white space-y-4">
      <h3 class="font-bold text-base sm:text-lg">🏷️ 価格データの登録</h3>
      <form id="form-add-price" class="space-y-3">
        <div>
          <label class="block text-xs font-bold mb-1">商品名 <span class="text-rose-500">*</span></label>
          <input id="price-modal-prod" type="text" placeholder="例: 卵 (10個入), 牛乳, 豚ロース" required class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border rounded-xl" />
        </div>

        <div>
          <label class="block text-xs font-bold mb-1">スーパー・店舗</label>
          <select id="price-modal-store" class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border rounded-xl">
            ${stores.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
          </select>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block text-xs font-bold mb-1">価格 (円) <span class="text-rose-500">*</span></label>
            <input id="price-modal-val" type="number" min="1" placeholder="298" required class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">内容量</label>
            <input id="price-modal-cap" type="number" min="1" value="1" required class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
          </div>
          <div>
            <label class="block text-xs font-bold mb-1">単位</label>
            <input id="price-modal-unit" type="text" value="個" required class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border rounded-xl" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold mb-1">記録日</label>
          <input id="price-modal-date" type="date" value="${todayStr}" class="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button type="button" id="price-cancel-btn" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-500">キャンセル</button>
          <button type="submit" class="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs sm:text-sm shadow-md">登録する</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);

  const close = () => modal.remove();
  modal.querySelector('#price-cancel-btn').onclick = close;
  modal.querySelector('#form-add-price').onsubmit = (e) => {
    e.preventDefault();
    const productName = modal.querySelector('#price-modal-prod').value.trim();
    const storeId = modal.querySelector('#price-modal-store').value;
    const price = Number(modal.querySelector('#price-modal-val').value);
    const capacity = Number(modal.querySelector('#price-modal-cap').value) || 1;
    const unit = modal.querySelector('#price-modal-unit').value.trim() || '個';
    const date = modal.querySelector('#price-modal-date').value;

    onAddPriceRecord({
      productName,
      storePrice: { storeId, price, capacity, unit, date }
    });
    showToast(`「${productName}」の価格を記録しました`, 'success');
    close();
  };
}
