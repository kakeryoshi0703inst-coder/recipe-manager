/**
 * Mobile Bottom Navigation Bar (Smartphone UX)
 * Thumb-friendly, fast switching, badge alerts.
 */

import { NAV_ITEMS } from './Sidebar.js';

export function renderMobileBottomNav(container, { currentTab, onSelectTab, counts = {} }) {
  container.innerHTML = `
    <nav class="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200/80 dark:border-slate-800/80 px-2 py-1.5 transition-colors">
      <div class="flex items-center justify-around max-w-lg mx-auto">
        ${NAV_ITEMS.map(item => {
          const isActive = currentTab === item.id;
          const badgeVal = item.badgeKey ? counts[item.badgeKey] : 0;

          return `
            <button
              data-mobile-nav-id="${item.id}"
              class="relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
                isActive
                  ? 'text-orange-600 dark:text-orange-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }"
            >
              <div class="relative p-1">
                <svg class="w-6 h-6 transition-transform ${isActive ? 'scale-110' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  ${item.icon}
                </svg>
                ${badgeVal > 0 ? `
                  <span class="absolute -top-1 -right-1.5 w-4 h-4 text-[10px] font-bold rounded-full flex items-center justify-center ${
                    item.badgeKey === 'expiringCount'
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-orange-500 text-white'
                  }">
                    ${badgeVal > 9 ? '9+' : badgeVal}
                  </span>
                ` : ''}
              </div>
              <span class="text-[10px] tracking-tight mt-0.5">${item.label}</span>
            </button>
          `;
        }).join('')}
      </div>
    </nav>
  `;

  // Bind events
  container.querySelectorAll('button[data-mobile-nav-id]').forEach(btn => {
    btn.onclick = () => {
      const navId = btn.getAttribute('data-mobile-nav-id');
      onSelectTab(navId);
    };
  });
}
