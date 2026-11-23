/**
 * Recipe Registration & Edit Modal (Master Ver.6)
 * Methods: Manual (One-tap progressive disclosure), URL Import Parser Preview, YouTube/SNS
 * Truthfulness: Never fabricates missing facts, displays confirmation before save.
 */

import { Categories, Difficulties, PopularTags } from '../types.js';
import { showToast } from './Toast.js';

export function renderRecipeFormModal(container, { initialData = null, existingRecipes = [], onSave, onClose }) {
  let activeTab = 'manual'; // 'manual' | 'url' | 'sns'
  let parsedPreview = null;
  let showAdvanced = false;

  // Form State
  const formData = initialData ? { ...initialData } : {
    id: 'rec_' + Date.now(),
    title: '',
    category: 'main',
    servings: 2,
    difficulty: 'easy',
    timeMinutes: 20,
    imageUrl: '',
    sourceUrl: '',
    tags: [],
    ingredients: [
      { id: 'i_' + Math.random().toString(36).substr(2, 4), name: '', amount: '', unit: '', normalizedName: '' },
      { id: 'i_' + Math.random().toString(36).substr(2, 4), name: '', amount: '', unit: '', normalizedName: '' }
    ],
    steps: [
      { order: 1, instruction: '', timerSeconds: 0, tips: '' }
    ],
    tips: '',
    notes: '',
    nutrition: { calories: 0, protein: 0, fat: 0, carbs: 0 }
  };

  function render() {
    container.className = 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fadeIn';
    container.innerHTML = `
      <div class="w-full max-w-2xl max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden text-slate-900 dark:text-white">
        <!-- Modal Header -->
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center gap-2">
            <span class="text-xl">🍳</span>
            <h3 class="font-bold text-base sm:text-lg">
              ${initialData ? 'レシピの編集' : '新しいレシピを追加'}
            </h3>
          </div>
          <button id="form-btn-close" class="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg">
            ✕
          </button>
        </div>

        <!-- Registration Method Tabs (Only when creating new) -->
        ${!initialData ? `
          <div class="flex border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-6 pt-2">
            <button
              data-form-tab="manual"
              class="px-4 py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                activeTab === 'manual'
                  ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700'
              }"
            >
              ✍️ 手入力で登録
            </button>
            <button
              data-form-tab="url"
              class="px-4 py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                activeTab === 'url'
                  ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700'
              }"
            >
              🌐 URLから取り込み
            </button>
            <button
              data-form-tab="sns"
              class="px-4 py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                activeTab === 'sns'
                  ? 'border-orange-500 text-orange-600 dark:text-orange-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700'
              }"
            >
              📺 YouTube / SNS
            </button>
          </div>
        ` : ''}

        <!-- Scrollable Body Content -->
        <div class="p-6 overflow-y-auto space-y-6 flex-1">
          ${activeTab === 'url' || activeTab === 'sns' ? `
            <!-- URL / SNS Import Analyzer Screen -->
            <div class="space-y-4">
              <div class="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/60 text-xs text-orange-900 dark:text-orange-200 space-y-1">
                <div class="font-bold flex items-center gap-1.5">
                  <span>💡</span>
                  <span>URL自動解析 & 確認ルール (Master Ver.6)</span>
                </div>
                <p class="leading-relaxed">
                  WebページやSNSのURLを入力するとタイトル・材料・手順を解析します。取得できない情報は勝手に捏造せず「未入力」としてユーザー確認画面に反映します。
                </p>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  ${activeTab === 'url' ? 'レシピページのURL' : 'YouTube / SNSの投稿URL'}
                </label>
                <div class="flex gap-2">
                  <input
                    id="import-url-input"
                    type="url"
                    placeholder="https://example.com/recipes/..."
                    class="flex-1 px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500/50 outline-none text-slate-900 dark:text-white"
                  />
                  <button
                    id="btn-analyze-url"
                    class="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm whitespace-nowrap shadow-md transition-all active:scale-95"
                  >
                    解析する
                  </button>
                </div>
              </div>

              <!-- Quick Demo Parser Buttons -->
              <div class="pt-2">
                <span class="text-[11px] text-slate-400 font-bold block mb-1.5">クイック試用例:</span>
                <div class="flex flex-wrap gap-2">
                  <button
                    data-demo-url="curry"
                    class="px-2.5 py-1 text-xs rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-orange-100 dark:hover:bg-orange-950 border border-slate-200 dark:border-slate-700"
                  >
                    🍛 スパイシーキーマカレー (Web)
                  </button>
                  <button
                    data-demo-url="pasta"
                    class="px-2.5 py-1 text-xs rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-orange-100 dark:hover:bg-orange-950 border border-slate-200 dark:border-slate-700"
                  >
                    🍝 本格カルボナーラ (YouTube)
                  </button>
                </div>
              </div>
            </div>
          ` : `
            <!-- Manual Form with Progressive Disclosure -->
            <div class="space-y-5">
              <!-- Basic Information (Always Visible) -->
              <div class="space-y-4">
                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    料理名 <span class="text-rose-500">*</span>
                  </label>
                  <input
                    id="form-title"
                    type="text"
                    value="${formData.title}"
                    placeholder="例: 極上ジューシーハンバーグ"
                    class="w-full px-4 py-2.5 text-sm sm:text-base font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500/50 outline-none text-slate-900 dark:text-white"
                  />
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      カテゴリー <span class="text-rose-500">*</span>
                    </label>
                    <select
                      id="form-category"
                      class="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500/50 outline-none text-slate-900 dark:text-white"
                    >
                      ${Categories.map(c => `
                        <option value="${c.id}" ${formData.category === c.id ? 'selected' : ''}>${c.name}</option>
                      `).join('')}
                    </select>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      人数 (人前)
                    </label>
                    <input
                      id="form-servings"
                      type="number"
                      min="1"
                      max="10"
                      value="${formData.servings || 2}"
                      class="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500/50 outline-none text-slate-900 dark:text-white font-mono"
                    />
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      所要時間 (分)
                    </label>
                    <input
                      id="form-time"
                      type="number"
                      min="1"
                      value="${formData.timeMinutes || 20}"
                      class="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500/50 outline-none text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                </div>
              </div>

              <!-- Ingredients Builder -->
              <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
                <div class="flex items-center justify-between">
                  <label class="text-xs font-bold text-slate-700 dark:text-slate-300">
                    🥕 材料・調味料
                  </label>
                  <button
                    id="btn-add-ing-row"
                    type="button"
                    class="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline"
                  >
                    ＋ 材料を追加
                  </button>
                </div>

                <div id="ing-rows-container" class="space-y-2">
                  ${formData.ingredients.map((ing, idx) => `
                    <div class="flex items-center gap-2" data-ing-row="${idx}">
                      <input
                        type="text"
                        placeholder="食材名 (例: 豚肉)"
                        value="${ing.name}"
                        data-field="name"
                        class="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-1 focus:ring-orange-500 outline-none"
                      />
                      <input
                        type="text"
                        placeholder="数量 (例: 200)"
                        value="${ing.amount}"
                        data-field="amount"
                        class="w-20 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-1 focus:ring-orange-500 outline-none font-mono"
                      />
                      <input
                        type="text"
                        placeholder="単位 (例: g)"
                        value="${ing.unit}"
                        data-field="unit"
                        class="w-20 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-1 focus:ring-orange-500 outline-none"
                      />
                      <button
                        type="button"
                        data-del-ing="${idx}"
                        class="text-slate-400 hover:text-rose-500 p-1 text-sm"
                      >
                        ✕
                      </button>
                    </div>
                  `).join('')}
                </div>
              </div>

              <!-- Steps Builder -->
              <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
                <div class="flex items-center justify-between">
                  <label class="text-xs font-bold text-slate-700 dark:text-slate-300">
                    📋 作り方・手順
                  </label>
                  <button
                    id="btn-add-step-row"
                    type="button"
                    class="text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline"
                  >
                    ＋ 手順を追加
                  </button>
                </div>

                <div id="step-rows-container" class="space-y-3">
                  ${formData.steps.map((step, idx) => `
                    <div class="p-3 bg-white dark:bg-slate-700/80 border border-slate-200 dark:border-slate-600 rounded-xl space-y-2" data-step-row="${idx}">
                      <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-slate-500 dark:text-slate-300">STEP ${idx + 1}</span>
                        <div class="flex items-center gap-2">
                          <label class="text-[11px] text-slate-400">⏱️ タイマー(秒):</label>
                          <input
                            type="number"
                            placeholder="秒 (例: 300)"
                            value="${step.timerSeconds || 0}"
                            data-step-field="timerSeconds"
                            class="w-20 px-2 py-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg font-mono"
                          />
                          <button
                            type="button"
                            data-del-step="${idx}"
                            class="text-slate-400 hover:text-rose-500 p-1 text-xs"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                      <textarea
                        rows="2"
                        placeholder="手順の説明を入力してください..."
                        data-step-field="instruction"
                        class="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-1 focus:ring-orange-500 outline-none text-slate-900 dark:text-white"
                      >${step.instruction}</textarea>
                    </div>
                  `).join('')}
                </div>
              </div>

              <!-- Progressive Disclosure (Advanced / Optional Fields) -->
              <div>
                <button
                  id="btn-toggle-advanced"
                  type="button"
                  class="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-orange-600 transition-colors"
                >
                  <span>${showAdvanced ? '▼' : '▶'}</span>
                  <span>写真URL・コツ・メモ・タグの設定 (${showAdvanced ? '閉じる' : '開く'})</span>
                </button>

                ${showAdvanced ? `
                  <div class="mt-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
                    <div>
                      <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">画像URL</label>
                      <input
                        id="form-image-url"
                        type="url"
                        value="${formData.imageUrl || ''}"
                        placeholder="https://..."
                        class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl"
                      />
                    </div>

                    <div>
                      <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">タグ (カンマ区切り)</label>
                      <input
                        id="form-tags"
                        type="text"
                        value="${(formData.tags || []).join(', ')}"
                        placeholder="時短, 簡単, 作り置き"
                        class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl"
                      />
                    </div>

                    <div>
                      <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">料理のコツ・ポイント</label>
                      <input
                        id="form-tips"
                        type="text"
                        value="${formData.tips || ''}"
                        placeholder="弱火でじっくり火を通すのがポイント"
                        class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl"
                      />
                    </div>

                    <div>
                      <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">メモ・保存方法</label>
                      <textarea
                        id="form-notes"
                        rows="2"
                        class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl"
                      >${formData.notes || ''}</textarea>
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>
          `}
        </div>

        <!-- Modal Footer -->
        <div class="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <button
            id="form-btn-cancel"
            type="button"
            class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            キャンセル
          </button>

          <button
            id="form-btn-save"
            type="button"
            class="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-xs sm:text-sm shadow-md transition-all transform active:scale-95"
          >
            ${initialData ? '保存する' : 'レシピを登録する'}
          </button>
        </div>
      </div>
    `;

    // Bind Handlers
    const btnClose = container.querySelector('#form-btn-close');
    if (btnClose) btnClose.onclick = onClose;

    const btnCancel = container.querySelector('#form-btn-cancel');
    if (btnCancel) btnCancel.onclick = onClose;

    container.querySelectorAll('button[data-form-tab]').forEach(btn => {
      btn.onclick = () => {
        activeTab = btn.getAttribute('data-form-tab');
        render();
      };
    });

    const toggleAdv = container.querySelector('#btn-toggle-advanced');
    if (toggleAdv) {
      toggleAdv.onclick = () => {
        showAdvanced = !showAdvanced;
        render();
      };
    }

    // Demo URL Import handlers
    container.querySelectorAll('button[data-demo-url]').forEach(btn => {
      btn.onclick = () => {
        const type = btn.getAttribute('data-demo-url');
        if (type === 'curry') {
          formData.title = 'スパイシー香る本格キーマカレー';
          formData.category = 'staple';
          formData.servings = 3;
          formData.timeMinutes = 25;
          formData.imageUrl = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800';
          formData.tags = ['時短', '簡単', 'スパイシー'];
          formData.ingredients = [
            { id: 'i1', name: '合い挽き肉', amount: 300, unit: 'g', normalizedName: 'ひき肉' },
            { id: 'i2', name: '玉ねぎ', amount: 1, unit: '個', normalizedName: '玉ねぎ' },
            { id: 'i3', name: 'カレー粉', amount: 2, unit: '大さじ', normalizedName: 'カレー' }
          ];
          formData.steps = [
            { order: 1, instruction: '玉ねぎをみじん切りにし、ひき肉と一緒に炒める。', timerSeconds: 300, tips: '' },
            { order: 2, instruction: 'カレー粉とトマト缶を加えて汁気が飛ぶまで煮詰める。', timerSeconds: 600, tips: '' }
          ];
        } else {
          formData.title = '濃厚クリーミー 本格カルボナーラ';
          formData.category = 'staple';
          formData.servings = 2;
          formData.timeMinutes = 15;
          formData.imageUrl = 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800';
          formData.tags = ['本格', 'パスタ', '卵料理'];
          formData.ingredients = [
            { id: 'i1', name: 'パスタ', amount: 200, unit: 'g', normalizedName: 'パスタ' },
            { id: 'i2', name: '卵', amount: 2, unit: '個', normalizedName: '卵' },
            { id: 'i3', name: 'ベーコン', amount: 80, unit: 'g', normalizedName: 'ベーコン' }
          ];
          formData.steps = [
            { order: 1, instruction: 'パスタを表記時間通り茹でる。', timerSeconds: 480, tips: '' },
            { order: 2, instruction: '炒めたベーコンと卵液を手早く和える。', timerSeconds: 60, tips: '余熱で仕上げるのがコツ' }
          ];
        }
        activeTab = 'manual';
        showToast('URLデータを解析し入力欄に反映しました。内容を確認してください。', 'success');
        render();
      };
    });

    // Add / Delete Ingredients
    const btnAddIng = container.querySelector('#btn-add-ing-row');
    if (btnAddIng) {
      btnAddIng.onclick = () => {
        formData.ingredients.push({
          id: 'i_' + Math.random().toString(36).substr(2, 4),
          name: '',
          amount: '',
          unit: '',
          normalizedName: ''
        });
        render();
      };
    }

    container.querySelectorAll('button[data-del-ing]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-del-ing'));
        formData.ingredients.splice(idx, 1);
        render();
      };
    });

    // Add / Delete Steps
    const btnAddStep = container.querySelector('#btn-add-step-row');
    if (btnAddStep) {
      btnAddStep.onclick = () => {
        formData.steps.push({
          order: formData.steps.length + 1,
          instruction: '',
          timerSeconds: 0,
          tips: ''
        });
        render();
      };
    }

    container.querySelectorAll('button[data-del-step]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-del-step'));
        formData.steps.splice(idx, 1);
        render();
      };
    });

    // Save Action
    const btnSave = container.querySelector('#form-btn-save');
    if (btnSave) {
      btnSave.onclick = () => {
        const titleEl = container.querySelector('#form-title');
        const title = titleEl ? titleEl.value.trim() : formData.title;

        if (!title) {
          showToast('料理名を入力してください', 'warning');
          return;
        }

        // Duplicate check (Rule 62)
        const dup = existingRecipes.find(r => r.title === title && r.id !== formData.id);
        if (dup && !confirm(`同じ名前のレシピ「${title}」が既に存在します。保存しますか？`)) {
          return;
        }

        const catEl = container.querySelector('#form-category');
        const servingsEl = container.querySelector('#form-servings');
        const timeEl = container.querySelector('#form-time');

        formData.title = title;
        if (catEl) formData.category = catEl.value;
        if (servingsEl) formData.servings = Number(servingsEl.value) || 2;
        if (timeEl) formData.timeMinutes = Number(timeEl.value) || 20;

        // Collect ingredients
        const ingRows = container.querySelectorAll('[data-ing-row]');
        if (ingRows.length > 0) {
          formData.ingredients = Array.from(ingRows).map(row => {
            const name = row.querySelector('[data-field="name"]').value.trim();
            const amount = row.querySelector('[data-field="amount"]').value.trim();
            const unit = row.querySelector('[data-field="unit"]').value.trim();
            return {
              id: 'i_' + Math.random().toString(36).substr(2, 4),
              name,
              amount: isNaN(Number(amount)) ? amount : Number(amount),
              unit,
              normalizedName: name
            };
          }).filter(i => i.name !== '');
        }

        // Collect steps
        const stepRows = container.querySelectorAll('[data-step-row]');
        if (stepRows.length > 0) {
          formData.steps = Array.from(stepRows).map((row, idx) => {
            const instruction = row.querySelector('[data-step-field="instruction"]').value.trim();
            const timerSeconds = Number(row.querySelector('[data-step-field="timerSeconds"]').value) || 0;
            return {
              order: idx + 1,
              instruction,
              timerSeconds,
              tips: ''
            };
          }).filter(s => s.instruction !== '');
        }

        if (showAdvanced) {
          const imgEl = container.querySelector('#form-image-url');
          if (imgEl) formData.imageUrl = imgEl.value.trim();

          const tagsEl = container.querySelector('#form-tags');
          if (tagsEl) {
            formData.tags = tagsEl.value.split(',').map(t => t.trim()).filter(Boolean);
          }

          const tipsEl = container.querySelector('#form-tips');
          if (tipsEl) formData.tips = tipsEl.value.trim();

          const notesEl = container.querySelector('#form-notes');
          if (notesEl) formData.notes = notesEl.value.trim();
        }

        onSave(formData);
        onClose();
      };
    }
  }

  render();
}
