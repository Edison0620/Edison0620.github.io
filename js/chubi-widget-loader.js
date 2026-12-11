'use strict';

(function () {
  if (window.__chubiWidgetLoaded) return;
  window.__chubiWidgetLoaded = true;

  var STORAGE_KEY = 'chubi_widget_collapsed';
  var POS_KEY = 'chubi_widget_pos';
  var WARM_KEY = 'chubi_widget_warm';
  var MIN_DESKTOP_WIDTH = 960;
  var WIDGET_SIZE = 200;
  var isWarm = false;
  try {
    isWarm = sessionStorage.getItem(WARM_KEY) === '1';
  } catch (_) {}

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  function injectStyles() {
    if (document.getElementById('chubi-widget-style')) return;
    var style = document.createElement('style');
    style.id = 'chubi-widget-style';
    style.textContent = [
      '#chubi-widget-wrap {',
      '  position: fixed;',
      '  right: 84px;',
      '  bottom: 0;',
      '  width: ' + WIDGET_SIZE + 'px;',
      '  height: ' + WIDGET_SIZE + 'px;',
      '  z-index: 40;',
      '  pointer-events: auto;',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '  transition: opacity 0.25s ease;',
      '}',
      '#chubi-widget-wrap.is-loading {',
      '  opacity: 0;',
      '}',
      '#chubi-widget-wrap.is-dragging {',
      '  transition: none;',
      '}',
      '#chubi-widget-wrap.is-collapsed {',
      '  width: auto;',
      '  height: auto;',
      '  left: auto !important;',
      '  top: auto !important;',
      '  right: 84px;',
      '  bottom: 20px;',
      '}',
      '#chubi-widget-frame {',
      '  width: 100%;',
      '  height: 100%;',
      '  border: 0;',
      '  display: block;',
      '  background: transparent;',
      '  pointer-events: none;',
      '}',
      '#chubi-widget-hit {',
      '  position: absolute;',
      '  inset: 0;',
      '  z-index: 1;',
      '  cursor: grab;',
      '  touch-action: none;',
      '}',
      '#chubi-widget-wrap.is-dragging #chubi-widget-hit {',
      '  cursor: grabbing;',
      '}',
      '#chubi-widget-wrap.is-collapsed #chubi-widget-frame,',
      '#chubi-widget-wrap.is-collapsed #chubi-widget-hit {',
      '  display: none;',
      '}',
      '#chubi-widget-close {',
      '  position: absolute;',
      '  top: 6px;',
      '  right: 6px;',
      '  width: 22px;',
      '  height: 22px;',
      '  border: 1px solid rgba(255, 255, 255, 0.22);',
      '  border-radius: 999px;',
      '  background: rgba(20, 20, 24, 0.65);',
      '  color: #f3f3f3;',
      '  font-size: 13px;',
      '  line-height: 20px;',
      '  text-align: center;',
      '  padding: 0;',
      '  cursor: pointer;',
      '  opacity: 0;',
      '  transition: opacity 0.2s ease, transform 0.15s ease;',
      '  z-index: 2;',
      '}',
      '#chubi-widget-wrap:hover #chubi-widget-close {',
      '  opacity: 1;',
      '}',
      '#chubi-widget-close:hover {',
      '  transform: scale(1.08);',
      '  background: rgba(20, 20, 24, 0.88);',
      '}',
      '#chubi-widget-wrap.is-collapsed #chubi-widget-close {',
      '  display: none;',
      '}',
      '#chubi-widget-restore {',
      '  display: none;',
      '  border: 1px solid rgba(128, 128, 128, 0.28);',
      '  border-radius: 999px;',
      '  background: rgba(24, 24, 28, 0.78);',
      '  color: #fff;',
      '  backdrop-filter: blur(8px);',
      '  -webkit-backdrop-filter: blur(8px);',
      '  padding: 6px 12px;',
      '  font-size: 12px;',
      '  cursor: pointer;',
      '  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);',
      '}',
      '#chubi-widget-wrap.is-collapsed #chubi-widget-restore {',
      '  display: inline-flex;',
      '  align-items: center;',
      '}',
      '@media (max-width: 959px) {',
      '  #chubi-widget-wrap { display: none !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function applyPosition(wrap, left, top) {
    wrap.style.left = Math.round(left) + 'px';
    wrap.style.top = Math.round(top) + 'px';
    wrap.style.right = 'auto';
    wrap.style.bottom = 'auto';
  }

  function mount() {
    if (window.innerWidth < MIN_DESKTOP_WIDTH) return;
    if (document.getElementById('chubi-widget-wrap')) return;

    injectStyles();

    var wrap = document.createElement('div');
    wrap.id = 'chubi-widget-wrap';
    if (!isWarm) wrap.className = 'is-loading';
    wrap.setAttribute('data-clawd-ignore', 'true');
    wrap.setAttribute('data-site-effects-ignore', 'true');

    var hit = document.createElement('div');
    hit.id = 'chubi-widget-hit';

    var closeBtn = document.createElement('button');
    closeBtn.id = 'chubi-widget-close';
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', '收起荒野大啾比');
    closeBtn.textContent = '×';

    var restoreBtn = document.createElement('button');
    restoreBtn.id = 'chubi-widget-restore';
    restoreBtn.type = 'button';
    restoreBtn.textContent = '大啾比';

    var frame = document.createElement('iframe');
    frame.id = 'chubi-widget-frame';
    frame.title = '荒野大啾比 2.5D 挂件';
    frame.setAttribute('allowtransparency', 'true');

    var collapsed = false;
    try {
      collapsed = localStorage.getItem(STORAGE_KEY) === '1';
      var saved = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
      if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
        var maxX = Math.max(0, window.innerWidth - 40);
        var maxY = Math.max(0, window.innerHeight - 40);
        applyPosition(wrap, Math.min(Math.max(-WIDGET_SIZE + 40, saved.x), maxX), Math.min(Math.max(-WIDGET_SIZE + 40, saved.y), maxY));
      }
    } catch (_) {}

    function ensureFrameLoaded() {
      if (!frame.src) {
        frame.src = '/chubi-widget/index.html';
      }
    }

    function setCollapsed(next) {
      collapsed = next;
      wrap.classList.toggle('is-collapsed', collapsed);
      if (collapsed) {
        wrap.classList.remove('is-loading');
      } else {
        ensureFrameLoaded();
      }
      try {
        localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
      } catch (_) {}
    }

    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setCollapsed(true);
    });
    restoreBtn.addEventListener('click', function () {
      setCollapsed(false);
    });

    // Full-viewport unrestricted dragging + body-part click detection (parent stays in control -> clawd never freezes!)
    var dragState = null;
    hit.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      var rect = wrap.getBoundingClientRect();
      dragState = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origLeft: rect.left,
        origTop: rect.top,
        moved: false
      };
      try { hit.setPointerCapture(e.pointerId); } catch (_) {}
    });

    hit.addEventListener('pointermove', function (e) {
      if (!dragState || e.pointerId !== dragState.id) return;
      var dx = e.clientX - dragState.startX;
      var dy = e.clientY - dragState.startY;
      if (!dragState.moved && Math.hypot(dx, dy) > 6) {
        dragState.moved = true;
        wrap.classList.add('is-dragging');
      }
      if (dragState.moved) {
        applyPosition(wrap, dragState.origLeft + dx, dragState.origTop + dy);
      }
    });

    function finishDrag(e) {
      if (!dragState || e.pointerId !== dragState.id) return;
      var st = dragState;
      dragState = null;
      wrap.classList.remove('is-dragging');
      try { hit.releasePointerCapture(e.pointerId); } catch (_) {}

      if (st.moved) {
        var rect = wrap.getBoundingClientRect();
        try {
          localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(rect.left), y: Math.round(rect.top) }));
        } catch (_) {}
      } else if (frame.contentWindow) {
        var r = wrap.getBoundingClientRect();
        frame.contentWindow.postMessage(
          {
            type: 'chubi-click',
            u: (e.clientX - r.left) / Math.max(1, r.width),
            v: (e.clientY - r.top) / Math.max(1, r.height)
          },
          '*'
        );
      }
    }

    hit.addEventListener('pointerup', finishDrag);
    hit.addEventListener('pointercancel', finishDrag);

    wrap.appendChild(hit);
    wrap.appendChild(closeBtn);
    wrap.appendChild(restoreBtn);
    wrap.appendChild(frame);
    document.body.appendChild(wrap);

    if (collapsed) {
      wrap.classList.add('is-collapsed');
      wrap.classList.remove('is-loading');
    } else {
      ensureFrameLoaded();
    }

    window.addEventListener('message', function (event) {
      if (event.source !== frame.contentWindow) return;
      if (event.data && event.data.type === 'chubi-ready') {
        wrap.classList.remove('is-loading');
        try { sessionStorage.setItem(WARM_KEY, '1'); } catch (_) {}
      }
    });

    // Forward global pointer coordinates into iframe for full-page gaze tracking
    var pendingEvent = null;
    var rafId = 0;
    function flushPointer() {
      rafId = 0;
      if (!pendingEvent || collapsed || !frame.contentWindow) return;
      var rect = frame.getBoundingClientRect();
      frame.contentWindow.postMessage(
        {
          type: 'chubi-pointer',
          x: pendingEvent.clientX - rect.left,
          y: pendingEvent.clientY - rect.top
        },
        '*'
      );
      pendingEvent = null;
    }

    window.addEventListener(
      'pointermove',
      function (e) {
        if (collapsed) return;
        pendingEvent = e;
        if (!rafId) rafId = window.requestAnimationFrame(flushPointer);
      },
      { passive: true }
    );
  }

  function scheduleMount() {
    if (isWarm) {
      // Warm cache: mount immediately on cross-page navigation with zero fade delay
      mount();
    } else if (document.readyState === 'complete') {
      window.setTimeout(mount, 120);
    } else {
      // Cold first visit: wait for main page load to finish so tab spinner never stalls
      window.addEventListener('load', function () {
        window.setTimeout(mount, 120);
      }, { once: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleMount, { once: true });
  } else {
    scheduleMount();
  }
})();
