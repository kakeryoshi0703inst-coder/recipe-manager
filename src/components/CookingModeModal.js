/**
 * Step-by-Step Cooking Mode Modal (Master Ver.6)
 * Focused full-screen experience with giant typography, one-hand controls,
 * integrated step timers, Web Audio cues, and completion celebration.
 */

import { timerManager } from './GlobalTimerBar.js';
import { audioService } from '../services/audioService.js';
import { scaleAmount, formatAmountDisplay } from '../services/unitConverter.js';

export function renderCookingModeModal(container, { recipe, servings, onClose, onCompleteCooking }) {
  let currentStepIdx = 0;
  const steps = recipe.steps || [];
  const totalSteps = steps.length;
  const currentServings = servings || recipe.servings || 2;

  function render() {
    const step = steps[currentStepIdx] || { instruction: '調理完了', tips: '', timerSeconds: 0 };
    const progressPercent = totalSteps > 0 ? Math.round(((currentStepIdx + 1) / totalSteps) * 100) : 100;
    const isLastStep = currentStepIdx === totalSteps - 1;

    container.className = 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/95 backdrop-blur-xl animate-fadeIn';
    container.innerHTML = `
      <div class="w-full max-w-3xl flex flex-col justify-between h-[92vh] max-h-[850px] bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-2xl text-white">
        <!-- Top Bar: Progress & Title & Close -->
        <div>
          <div class="flex items-center justify-between gap-4 mb-3">
            <div class="flex items-center gap-2">
              <span class="text-xl">👨‍🍳</span>
              <div>
                <h2 class="text-sm sm:text-base font-bold text-slate-200 line-clamp-1">${recipe.title}</h2>
                <span class="text-[11px] text-slate-400 font-mono">${currentServings}人前 調理中</span>
              </div>
            </div>

            <button
              id="cooking-btn-close"
              class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
            >
              一時停止・終了 ✕
            </button>
          </div>

          <!-- Progress Bar -->
          <div class="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div
              class="bg-gradient-to-r from-orange-500 to-amber-400 h-full transition-all duration-300 rounded-full"
              style="width: ${progressPercent}%"
            ></div>
          </div>
        </div>

        <!-- Middle: Giant Focused Step Area -->
        <div class="my-auto py-6 space-y-6 text-center sm:text-left">
          <!-- Step Counter Badge -->
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs sm:text-sm font-black font-mono">
            <span>STEP ${(currentStepIdx + 1).toString().padStart(2, '0')} / ${totalSteps.toString().padStart(2, '0')}</span>
            <span class="text-slate-400 font-normal">(${progressPercent}%)</span>
          </div>

          <!-- Giant Readable Instruction -->
          <p class="text-xl sm:text-3xl lg:text-4xl font-black text-white leading-relaxed tracking-tight">
            ${step.instruction}
          </p>

          <!-- Tips if available -->
          ${step.tips ? `
            <div class="p-4 rounded-2xl bg-amber-950/40 border border-amber-800/60 text-amber-200 text-xs sm:text-sm text-left flex items-start gap-2.5">
              <span class="text-base flex-shrink-0">💡</span>
              <div>
                <strong class="font-bold">コツ:</strong> ${step.tips}
              </div>
            </div>
          ` : ''}

          <!-- Timer Launcher for this step -->
          ${step.timerSeconds > 0 ? `
            <div class="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-2">
              <button
                id="cooking-btn-start-timer"
                class="flex items-center gap-2 px-5 py-3 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm sm:text-base shadow-lg shadow-orange-500/30 transition-all active:scale-95"
              >
                <span>⏱️</span>
                <span>${Math.floor(step.timerSeconds / 60)}分タイマーを開始</span>
              </button>
              <span class="text-xs text-slate-400">バックグラウンドで動作します</span>
            </div>
          ` : ''}
        </div>

        <!-- Bottom Controls: Large Touch Navigation -->
        <div class="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            id="cooking-btn-prev"
            class="flex-1 max-w-[140px] py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm sm:text-base transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            ${currentStepIdx === 0 ? 'disabled' : ''}
          >
            ← 前の手順
          </button>

          ${!isLastStep ? `
            <button
              id="cooking-btn-next"
              class="flex-1 py-4 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white font-black text-base sm:text-lg shadow-xl shadow-orange-500/25 transition-all transform active:scale-98"
            >
              次へ進む (STEP ${currentStepIdx + 2}) →
            </button>
          ` : `
            <button
              id="cooking-btn-finish"
              class="flex-1 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black text-base sm:text-lg shadow-xl shadow-emerald-500/25 transition-all transform active:scale-98 animate-pulse"
            >
              🎉 調理完了！
            </button>
          `}
        </div>
      </div>
    `;

    // Bind event handlers
    const btnClose = container.querySelector('#cooking-btn-close');
    if (btnClose) btnClose.onclick = onClose;

    const btnPrev = container.querySelector('#cooking-btn-prev');
    if (btnPrev) {
      btnPrev.onclick = () => {
        if (currentStepIdx > 0) {
          currentStepIdx--;
          render();
        }
      };
    }

    const btnNext = container.querySelector('#cooking-btn-next');
    if (btnNext) {
      btnNext.onclick = () => {
        audioService.playStepComplete();
        if (currentStepIdx < totalSteps - 1) {
          currentStepIdx++;
          render();
        }
      };
    }

    const btnFinish = container.querySelector('#cooking-btn-finish');
    if (btnFinish) {
      btnFinish.onclick = () => {
        audioService.playStepComplete();
        showCompletionScreen();
      };
    }

    const btnStartTimer = container.querySelector('#cooking-btn-start-timer');
    if (btnStartTimer) {
      btnStartTimer.onclick = () => {
        timerManager.startTimer(`${recipe.title} (STEP ${currentStepIdx + 1})`, step.timerSeconds);
      };
    }
  }

  function showCompletionScreen() {
    container.innerHTML = `
      <div class="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center text-white space-y-6 shadow-2xl animate-fadeIn">
        <div class="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-amber-400 to-orange-500 flex items-center justify-center text-4xl shadow-xl shadow-orange-500/30">
          🎉
        </div>

        <div>
          <h3 class="text-2xl font-black text-white">料理が完成しました！</h3>
          <p class="text-sm text-slate-300 mt-2">
            「${recipe.title}」の調理お疲れ様でした。美味しく召し上がってください！
          </p>
        </div>

        <div class="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs text-slate-400 text-left space-y-1">
          <div class="font-bold text-slate-300">💡 使った食材の在庫管理</div>
          <div>食材を使った分だけ、冷蔵庫の在庫から減算または更新できます。</div>
        </div>

        <button
          id="btn-complete-done"
          class="w-full py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-base shadow-lg transition-all"
        >
          完了してホームに戻る
        </button>
      </div>
    `;

    const doneBtn = container.querySelector('#btn-complete-done');
    if (doneBtn) {
      doneBtn.onclick = () => {
        onCompleteCooking(recipe);
        onClose();
      };
    }
  }

  render();
}
