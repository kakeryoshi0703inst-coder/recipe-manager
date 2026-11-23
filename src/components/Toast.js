/**
 * Toast Notification System with Undo Support
 */

let toastContainer = null;

function ensureContainer() {
  if (!toastContainer && typeof document !== 'undefined') {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full';
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}

export function showToast(message, type = 'info', options = {}) {
  const container = ensureContainer();
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto flex items-center justify-between p-4 rounded-xl shadow-lg border backdrop-blur-md transform transition-all duration-300 translate-y-2 opacity-0 text-sm font-medium ${
    type === 'success' ? 'bg-emerald-900/90 text-white border-emerald-700' :
    type === 'error' ? 'bg-rose-900/90 text-white border-rose-700' :
    type === 'warning' ? 'bg-amber-900/90 text-white border-amber-700' :
    'bg-slate-900/90 text-white border-slate-700 dark:bg-slate-800/95'
  }`;

  const textSpan = document.createElement('span');
  textSpan.className = 'flex items-center gap-2 pr-2';
  textSpan.innerHTML = message;
  toast.appendChild(textSpan);

  if (options.undoAction) {
    const undoBtn = document.createElement('button');
    undoBtn.className = 'ml-3 px-2.5 py-1 text-xs font-bold bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors';
    undoBtn.innerText = '元に戻す';
    undoBtn.onclick = () => {
      options.undoAction();
      toast.remove();
    };
    toast.appendChild(undoBtn);
  }

  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  });

  const duration = options.duration || (options.undoAction ? 6000 : 3500);
  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
