(function () {
  if (window.__demoGuardActive) return;
  window.__demoGuardActive = true;

  function initDemoGuard() {
    if (!document.body) return;

    // 1. Disable text selection & long-press save menu on mobile (except form fields)
    const style = document.createElement('style');
    style.id = 'demo-guard-style';
    style.textContent = `
      html, body, body *:not(input):not(textarea):not(select) {
        -webkit-user-select: none !important;
        -moz-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
      }
      img {
        -webkit-user-drag: none !important;
        user-drag: none !important;
      }
      #demo-watermark-overlay {
        position: fixed;
        inset: 0;
        z-index: 9998;
        pointer-events: none !important;
        overflow: hidden;
        opacity: 0.9;
      }
      #demo-lock-pill {
        position: fixed;
        bottom: 12px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 9999;
        pointer-events: none !important;
        background: rgba(15, 17, 23, 0.88);
        color: #f8fafc;
        border: 1px solid rgba(255, 255, 255, 0.22);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        padding: 7px 14px;
        border-radius: 999px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.04em;
        white-space: nowrap;
        max-width: calc(100vw - 24px);
        overflow: hidden;
        text-overflow: ellipsis;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
      }
      #demo-guard-toast {
        position: fixed;
        top: 18px;
        left: 50%;
        transform: translateX(-50%) translateY(-16px);
        z-index: 10000;
        background: rgba(17, 24, 39, 0.94);
        color: #fff;
        padding: 10px 16px;
        border-radius: 10px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 13px;
        font-weight: 600;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s, transform 0.2s;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
        max-width: calc(100vw - 32px);
        text-align: center;
      }
      #demo-guard-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
    `;
    document.head.appendChild(style);

    // 2. Diagonal dual-tone SVG watermark (visible on both light and dark backgrounds)
    const svgPattern = encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220">
        <g transform="rotate(-26 160 110)">
          <text x="160" y="96" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="800" fill="rgba(120,120,130,0.20)" stroke="rgba(255,255,255,0.14)" stroke-width="0.6" letter-spacing="2">ДЕМО-ВЕРСИЯ</text>
          <text x="160" y="120" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" font-weight="700" fill="rgba(120,120,130,0.18)" stroke="rgba(255,255,255,0.12)" stroke-width="0.4" letter-spacing="1">НЕ ДЛЯ ПУБЛИКАЦИИ БЕЗ ОПЛАТЫ</text>
        </g>
      </svg>`
    );

    const overlay = document.createElement('div');
    overlay.id = 'demo-watermark-overlay';
    overlay.style.backgroundImage = `url("data:image/svg+xml,${svgPattern}")`;
    overlay.style.backgroundRepeat = 'repeat';
    document.body.appendChild(overlay);

    const lockPill = document.createElement('div');
    lockPill.id = 'demo-lock-pill';
    lockPill.textContent = '🔒 ДЕМО-МАКЕТ • Копирование отключено';
    document.body.appendChild(lockPill);

    const toast = document.createElement('div');
    toast.id = 'demo-guard-toast';
    toast.textContent = 'Демо-режим: сохранение и копирование отключены';
    document.body.appendChild(toast);

    // Disable closing top demo bar while guard is active
    const demoHideBtn = document.querySelector('#demoBar button');
    if (demoHideBtn) demoHideBtn.style.display = 'none';

    let toastTimer;
    function showToast(msg) {
      toast.textContent = msg;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
    }

    // 3. Block context menu, drag, copy, save & devtools shortcuts
    document.addEventListener('contextmenu', function (e) {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      e.preventDefault();
      showToast('Демо-режим: контекстное меню отключено');
    });

    document.addEventListener('dragstart', function (e) {
      e.preventDefault();
    });

    document.addEventListener('copy', function (e) {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      e.preventDefault();
      showToast('Демо-режим: копирование текста отключено');
    });

    document.addEventListener('keydown', function (e) {
      const k = (e.key || '').toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      const blocked =
        e.key === 'F12' ||
        (ctrlOrMeta && ['s', 'u', 'p'].includes(k)) ||
        (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c', 'k'].includes(k));
      if (blocked) {
        e.preventDefault();
        e.stopPropagation();
        showToast('Демо-режим: сохранение и просмотр кода отключены');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDemoGuard);
  } else {
    initDemoGuard();
  }
})();
