/**
 * Desktop / Tablet Sidebar Navigation Component
 */

export const NAV_ITEMS = [
  {
    id: 'home',
    label: 'ホーム',
    desc: '今日の提案 & サマリー',
    icon: `<path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />`
  },
  {
    id: 'recipes',
    label: 'レシピ',
    desc: '全レシピ & 料理モード',
    icon: `<path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />`
  },
  {
    id: 'shopping',
    label: '買い物',
    desc: '買い物リスト & 在庫差分',
    badgeKey: 'shoppingCount',
    icon: `<path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />`
  },
  {
    id: 'inventory',
    label: '食材・在庫',
    desc: '冷蔵庫 & 賞味期限管理',
    badgeKey: 'expiringCount',
    icon: `<path stroke-linecap="round" stroke-linejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />`
  },
  {
    id: 'prices',
    label: '価格比較',
    desc: 'スーパー別最安値',
    icon: `<path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />`
  }
];

export function renderSidebar(container, { currentTab, onSelectTab, counts = {} }) {
  container.innerHTML = `
    <aside class="w-64 flex-shrink-0 flex flex-col justify-between p-4 bg-white/50 dark:bg-slate-900/50 border-r border-slate-200/80 dark:border-slate-800/80 min-h-[calc(100vh-61px)]">
      <!-- Nav List -->
      <nav class="space-y-1.5">
        <p class="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          メインメニュー
        </p>

        ${NAV_ITEMS.map(item => {
          const isActive = currentTab === item.id;
          const badgeVal = item.badgeKey ? counts[item.badgeKey] : 0;

          return `
            <button
              data-nav-id="${item.id}"
              class="w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-left font-medium transition-all group ${
                isActive
                  ? 'bg-orange-500/10 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 font-bold shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }"
            >
              <div class="flex items-center gap-3">
                <div class="p-2 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:text-orange-500'
                }">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    ${item.icon}
                  </svg>
                </div>
                <div>
                  <div class="text-sm leading-tight">${item.label}</div>
                  <div class="text-[11px] text-slate-400 dark:text-slate-500 leading-tight mt-0.5">${item.desc}</div>
                </div>
              </div>

              ${badgeVal > 0 ? `
                <span class="px-2 py-0.5 text-xs font-bold rounded-full ${
                  item.badgeKey === 'expiringCount'
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 animate-pulse'
                    : 'bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-300'
                }">
                  ${badgeVal}
                </span>
              ` : ''}
            </button>
          `;
        }).join('')}
      </nav>

      <!-- Bottom Quick Summary Box -->
      <div class="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-rose-500/10 border border-orange-200/50 dark:border-orange-800/50">
        <div class="flex items-center gap-2 text-xs font-bold text-orange-700 dark:text-orange-300">
          <span>💡 本日のヒント</span>
        </div>
        <p class="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
          食材を登録しておくと、AIが賞味期限順に最適なレシピを自動提案します！
        </p>
      </div>
    </aside>
  `;

  // Bind click
  container.querySelectorAll('button[data-nav-id]').forEach(btn => {
    btn.onclick = () => {
      const navId = btn.getAttribute('data-nav-id');
      onSelectTab(navId);
    };
  });
}
