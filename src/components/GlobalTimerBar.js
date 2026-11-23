/**
 * Global Persistent Timer Manager & Floating Bar
 * Persists timers across screen transitions and plays Web Audio alarms upon completion.
 */

import { audioService } from '../services/audioService.js';
import { showToast } from './Toast.js';

class TimerManager {
  constructor() {
    this.activeTimers = [];
    this.listeners = [];
    this.interval = null;
  }

  subscribe(listener) {
    this.listeners.push(listener);
    listener(this.activeTimers);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(l => l([...this.activeTimers]));
  }

  startTimer(label, totalSeconds) {
    const id = 'timer_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const newTimer = {
      id,
      label: label || 'タイマー',
      totalSeconds,
      remainingSeconds: totalSeconds,
      isRunning: true,
      createdAt: Date.now()
    };

    this.activeTimers.push(newTimer);
    this.ensureInterval();
    this.notify();
    showToast(`⏱️ 「${newTimer.label}」タイマー(${this.formatTime(totalSeconds)})を開始しました`, 'info');
    return newTimer;
  }

  togglePause(id) {
    const timer = this.activeTimers.find(t => t.id === id);
    if (timer) {
      timer.isRunning = !timer.isRunning;
      this.notify();
    }
  }

  cancelTimer(id) {
    this.activeTimers = this.activeTimers.filter(t => t.id !== id);
    if (this.activeTimers.length === 0 && this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.notify();
  }

  ensureInterval() {
    if (this.interval) return;
    this.interval = setInterval(() => {
      let changed = false;
      this.activeTimers.forEach(timer => {
        if (timer.isRunning && timer.remainingSeconds > 0) {
          timer.remainingSeconds--;
          changed = true;
          if (timer.remainingSeconds === 0) {
            timer.isRunning = false;
            audioService.playTimerAlarm();
            showToast(`🔔 「${timer.label}」の時間になりました！`, 'success', { duration: 8000 });
          }
        }
      });
      if (changed) {
        this.notify();
      }
    }, 1000);
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}

export const timerManager = new TimerManager();

export function renderGlobalTimerBar(container) {
  timerManager.subscribe(timers => {
    if (!timers || timers.length === 0) {
      container.innerHTML = '';
      container.className = 'hidden';
      return;
    }

    container.className = 'fixed bottom-20 md:bottom-6 left-4 md:left-72 z-40 flex flex-wrap gap-2 pointer-events-auto';
    container.innerHTML = timers.map(timer => {
      const isFinished = timer.remainingSeconds === 0;
      const progress = ((timer.totalSeconds - timer.remainingSeconds) / timer.totalSeconds) * 100;

      return `
        <div class="flex items-center gap-3 px-4 py-2.5 rounded-2xl shadow-xl border backdrop-blur-md transition-all ${
          isFinished 
            ? 'bg-rose-600 text-white border-rose-400 animate-bounce' 
            : 'bg-slate-900/90 text-white border-slate-700 dark:bg-slate-800/95'
        }">
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold px-2 py-0.5 rounded-md ${isFinished ? 'bg-white/30' : 'bg-orange-500/30 text-orange-300'}">
              ⏱️ ${timer.label}
            </span>
            <span class="font-mono font-bold text-base tracking-wider ${isFinished ? 'text-yellow-200' : 'text-emerald-400'}">
              ${timerManager.formatTime(timer.remainingSeconds)}
            </span>
          </div>

          <div class="flex items-center gap-1.5 ml-1">
            ${!isFinished ? `
              <button data-action="toggle" data-id="${timer.id}" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors" title="${timer.isRunning ? '一時停止' : '再開'}">
                ${timer.isRunning ? '⏸️' : '▶️'}
              </button>
            ` : ''}
            <button data-action="cancel" data-id="${timer.id}" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs transition-colors" title="削除">
              ✕
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Attach listeners
    container.querySelectorAll('button[data-action]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const action = btn.getAttribute('data-action');
        const id = btn.getAttribute('data-id');
        if (action === 'toggle') timerManager.togglePause(id);
        if (action === 'cancel') timerManager.cancelTimer(id);
      };
    });
  });
}
