'use strict';

(function () {
  if (window.__chubiWidgetLoaded) return;
  window.__chubiWidgetLoaded = true;

  var STORAGE_KEY = 'chubi_widget_collapsed';
  var MIN_DESKTOP_WIDTH = 960;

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
      '  right: 12px;',
      '  bottom: 0;',
      '  width: 220px;',
      '  height: 220px;',
      '  z-index: 90;',
      '  pointer-events: auto;',
      '  transition: opacity 0.35s ease, transform 0.25s ease;',
      '}',
      '#chubi-widget-wrap.is-loading {',
      '  opacity: 0;',
      '  transform: translateY(12px);',
      '}',
      '#chubi-widget-wrap.is-collapsed {',
      '  width: auto;',
      '  height: auto;',
      '  right: 16px;',
      '  bottom: 16px;',
      '}',
      '#chubi-widget-frame {',
      '  width: 100%;',
      '  height: 100%;',
      '  border: 0;',
      '  display: block;',
      '  background: transparent;',
      '}',
      '#chubi-widget-wrap.is-collapsed #chubi-widget-frame {',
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
      '  padding: 6px 11px;',
      '  font-size: 13px;',
      '  cursor: pointer;',
      '  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);',
      '}',
      '#chubi-widget-wrap.is-collapsed #chubi-widget-restore {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '}',
      '@media (max-width: 959px) {',
      '  #chubi-widget-wrap { display: none !important; }',
      '}',
      'html.clawd-effects-active #chubi-widget-wrap,',
      'html.clawd-effects-active #chubi-widget-wrap * { cursor: pointer !important; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function mount() {
    if (window.innerWidth < MIN_DESKTOP_WIDTH) return;
    if (document.getElementById('chubi-widget-wrap')) return;

    injectStyles();

    var wrap = document.createElement('div');
    wrap.id = 'chubi-widget-wrap';
    wrap.className = 'is-loading';
    wrap.setAttribute('data-clawd-ignore', 'true');
    wrap.setAttribute('data-site-effects-ignore', 'true');

    var closeBtn = document.createElement('button');
    closeBtn.id = 'chubi-widget-close';
    closeBtn.type = 'button';
    closeBtn.title = '收起荒野大啾比';
    closeBtn.setAttribute('aria-label', '收起荒野大啾比');
    closeBtn.textContent = '×';

    var restoreBtn = document.createElement('button');
    restoreBtn.id = 'chubi-widget-restore';
    restoreBtn.type = 'button';
    restoreBtn.title = '展开荒野大啾比';
    restoreBtn.textContent = '🤠 大啾比';

    var frame = document.createElement('iframe');
    frame.id = 'chubi-widget-frame';
    frame.title = '荒野大啾比 2.5D 挂件';
    frame.setAttribute('allowtransparency', 'true');
    frame.setAttribute('loading', 'lazy');

    var collapsed = false;
    try {
      collapsed = localStorage.getItem(STORAGE_KEY) === '1';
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

    closeBtn.addEventListener('click', function () {
      setCollapsed(true);
    });
    restoreBtn.addEventListener('click', function () {
      setCollapsed(false);
    });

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

    // Fade in once WebGL stage finishes loading
    window.addEventListener('message', function (event) {
      if (event.source !== frame.contentWindow) return;
      if (event.data && event.data.type === 'chubi-ready') {
        wrap.classList.remove('is-loading');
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
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(mount, { timeout: 1500 });
    } else {
      window.setTimeout(mount, 400);
    }
  }

  if (document.readyState === 'complete') {
    scheduleMount();
  } else {
    window.addEventListener('load', scheduleMount, { once: true });
  }
})();
