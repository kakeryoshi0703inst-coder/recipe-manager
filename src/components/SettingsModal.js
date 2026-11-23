/**
 * Settings & Data Backup / Restore Modal (Master Ver.6)
 * JSON Export / Import, Reset Data, Theme Switcher.
 */

import { db } from '../db/database.js';
import { showToast } from './Toast.js';

export function renderSettingsModal(container, { isDark, onToggleTheme, onDataReload, onClose }) {
  container.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn';
  container.innerHTML = `
    <div class="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-900 dark:text-white space-y-6">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <span class="text-2xl">⚙️</span>
          <div>
            <h3 class="font-bold text-lg">設定 & データ管理</h3>
            <p class="text-xs text-slate-400">バックアップ・復元・テーマ設定</p>
          </div>
        </div>
        <button id="settings-close-btn" class="p-1 text-slate-400 hover:text-slate-600 text-lg">✕</button>
      </div>

      <!-- Theme Switcher -->
      <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between">
        <div>
          <div class="font-bold text-sm">外観テーマ</div>
          <div class="text-xs text-slate-400">ダークモード / ライトモード</div>
        </div>
        <button
          id="btn-settings-toggle-theme"
          class="px-4 py-2 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-xs font-bold shadow-sm"
        >
          ${isDark ? '🌙 ダークモード (ON)' : '☀️ ライトモード (ON)'}
        </button>
      </div>

      <!-- Data Backup / Export -->
      <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
        <div>
          <div class="font-bold text-sm">📦 データのエクスポート (バックアップ)</div>
          <div class="text-xs text-slate-400">レシピ、在庫、買い物、価格データをJSON形式で保存します。</div>
        </div>
        <button
          id="btn-export-json"
          class="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-sm transition-all"
        >
          JSONバックアップをダウンロード
        </button>
      </div>

      <!-- Data Import / Restore -->
      <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
        <div>
          <div class="font-bold text-sm">📥 データのインポート (復元)</div>
          <div class="text-xs text-slate-400">保存したJSONファイルを読み込みデータを復元します。</div>
        </div>
        <input type="file" id="input-import-json" accept=".json" class="hidden" />
        <button
          id="btn-trigger-import"
          class="w-full py-2.5 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all"
        >
          JSONファイルを選択して復元
        </button>
      </div>

      <!-- Reset Sample Data -->
      <div class="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div>
          <div class="text-xs font-bold text-slate-700 dark:text-slate-300">初期デモデータへのリセット</div>
          <div class="text-[11px] text-slate-400">初期サンプルレシピ・在庫状態に戻します。</div>
        </div>
        <button
          id="btn-reset-demo"
          class="px-3 py-1.5 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-rose-200 dark:border-rose-900 transition-colors"
        >
          初期化
        </button>
      </div>
    </div>
  `;

  // Handlers
  const close = () => {
    container.className = 'hidden';
    onClose();
  };
  container.querySelector('#settings-close-btn').onclick = close;

  const themeBtn = container.querySelector('#btn-settings-toggle-theme');
  if (themeBtn) {
    themeBtn.onclick = () => {
      onToggleTheme();
      close();
    };
  }

  // Export
  const exportBtn = container.querySelector('#btn-export-json');
  if (exportBtn) {
    exportBtn.onclick = async () => {
      try {
        const payload = await db.exportAllData();
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `recipe_manager_backup_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('バックアップデータをダウンロードしました', 'success');
      } catch (err) {
        showToast('エクスポートに失敗しました: ' + err.message, 'error');
      }
    };
  }

  // Import
  const fileInput = container.querySelector('#input-import-json');
  const triggerImportBtn = container.querySelector('#btn-trigger-import');
  if (triggerImportBtn && fileInput) {
    triggerImportBtn.onclick = () => fileInput.click();
    fileInput.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const json = JSON.parse(text);
        await db.importAllData(json);
        showToast('データを復元しました', 'success');
        onDataReload();
        close();
      } catch (err) {
        showToast('インポートに失敗しました: ' + err.message, 'error');
      }
    };
  }

  // Reset
  const resetBtn = container.querySelector('#btn-reset-demo');
  if (resetBtn) {
    resetBtn.onclick = async () => {
      if (confirm('初期サンプルデータにリセットしますか？現在の編集内容は上書きされます。')) {
        await db.resetToSeed();
        showToast('初期サンプルデータにリセットしました', 'success');
        onDataReload();
        close();
      }
    };
  }
}
