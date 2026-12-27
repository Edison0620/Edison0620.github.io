'use strict';

(function () {
  if (window.__chubiWidgetLoaded) return;
  window.__chubiWidgetLoaded = true;

  var STORAGE_KEY = 'chubi_widget_collapsed';
  var POS_KEY = 'chubi_widget_pos_v3';
  var MIN_DESKTOP_WIDTH = 1120;
  var WIDGET_SIZE = 176;
  var POSTER_SRC = 'data:image/webp;base64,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';
  var HAT_SRC = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1ODAgMjgwIiBmaWxsPSJub25lIj4gPHBhdGggZD0iTTE1NiAxNDIgQzE2NiA5OCwgMTgwIDU2LCAxOTggMzQgQzIyMiAxMCwgMjYwIDYsIDMwNiAxNCBDMzU0IDIyLCAzOTYgMzQsIDQxMiA1OCBDNDI0IDgwLCA0MzAgMTIwLCA0MzQgMTY2IEwxNTYgMTQyIFoiIGZpbGw9IiNGNkY1RjAiIHN0cm9rZT0iIzE4MTUxMyIgc3Ryb2tlLXdpZHRoPSIxMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+IDxwYXRoIGQ9Ik0zNDIgNDIgQzM2NCA0NiwgMzgyIDU4LCAzOTIgNzIiIHN0cm9rZT0iIzE4MTUxMyIgc3Ryb2tlLXdpZHRoPSI5IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz4gPHBhdGggZD0iTTE1OCAxMjQgQzIyMiAxMDYsIDMxNiAxMDgsIDQzMiAxNDYgTDQzNSAxODQgQzMyNiAxNTQsIDIzMiAxNDgsIDE1MiAxNjIgWiIgZmlsbD0iIzZGNTk0RSIgc3Ryb2tlPSIjMTgxNTEzIiBzdHJva2Utd2lkdGg9IjEwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+IDxwYXRoIGQ9Ik0yNTQgMTM0IEMyOTQgMTM2LCAzMzYgMTQ0LCAzNzAgMTU2IiBzdHJva2U9IiMxODE1MTMiIHN0cm9rZS13aWR0aD0iNiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+IDxwYXRoIGQ9Ik0xNTYgMTQyIEMxMTAgMTIwLCA2MCAxMTIsIDI4IDEzMiBDNCAxNDgsIDQgMTg2LCAyOCAyMTQgQzU2IDI0NCwgMTA4IDI0MiwgMTY4IDIzMiBDMjU4IDIxOCwgMzU2IDIzNCwgNDU2IDIzMiBDNTEwIDIzMCwgNTQ0IDIyNCwgNTYwIDIyNiBDNTcyIDIyMCwgNTc0IDIwMiwgNTYyIDE5MCBDNTQ2IDE3NiwgNTAyIDE4MiwgNDQyIDE5MCBDMzY2IDE5OCwgMjg2IDE3OCwgMTU2IDE0MiBaIiBmaWxsPSIjRjZGNUYwIiBzdHJva2U9IiMxODE1MTMiIHN0cm9rZS13aWR0aD0iMTEiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPiA8cGF0aCBkPSJNNDAgMTU0IEM2NCAxMzgsIDEwMCAxMzgsIDEzNiAxNTIiIHN0cm9rZT0iIzE4MTUxMyIgc3Ryb2tlLXdpZHRoPSI3LjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPiA8cGF0aCBkPSJNMTc0IDE2NiBDMjYyIDE5OCwgMzY2IDIxOCwgNDY4IDIxMiBDNTA2IDIwOCwgNTM2IDIwMCwgNTUwIDIwMiIgc3Ryb2tlPSIjMTgxNTEzIiBzdHJva2Utd2lkdGg9IjgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPiA8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSg0MDIgMTUyKSByb3RhdGUoOCkiPiA8Y2lyY2xlIGN4PSIwIiBjeT0iMCIgcj0iMzUiIGZpbGw9IiNGNkY1RjAiIHN0cm9rZT0iIzE4MTUxMyIgc3Ryb2tlLXdpZHRoPSI5Ii8+IDxjaXJjbGUgY3g9IjAiIGN5PSIwIiByPSIyNSIgZmlsbD0iIzZGNTk0RSIgc3Ryb2tlPSIjMTgxNTEzIiBzdHJva2Utd2lkdGg9IjUiLz4gPHBvbHlnb24gcG9pbnRzPSIwLC0xOSA1LjUsLTYuNSAxOSwtNS41IDguNSwzLjUgMTEuOCwxNyAwLDkuOCAtMTEuOCwxNyAtOC41LDMuNSAtMTksLTUuNSAtNS41LC02LjUiIGZpbGw9IiNGNkY1RjAiIHN0cm9rZT0iIzE4MTUxMyIgc3Ryb2tlLXdpZHRoPSI0LjUiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4gPC9nPiA8L3N2Zz4=';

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
      '  left: min(calc(75% + 122px), calc(100vw - 192px));',
      '  top: 56%;',
      '  transform: translateY(-50%);',
      '  width: ' + WIDGET_SIZE + 'px;',
      '  height: ' + WIDGET_SIZE + 'px;',
      '  z-index: 40;',
      '  pointer-events: auto;',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '}',
      '#chubi-widget-wrap.is-collapsed {',
      '  width: 80px;',
      '  height: 96px;',
      '  left: auto !important;',
      '  top: 56% !important;',
      '  transform: translateY(-50%) !important;',
      '  right: 0 !important;',
      '  bottom: auto !important;',
      '  overflow: visible;',
      '}',
      '#chubi-widget-wrap.is-collapsed::before {',
      '  content: "";',
      '  position: absolute;',
      '  right: 0;',
      '  top: 44px;',
      '  width: 14px;',
      '  height: 4px;',
      '  border-radius: 2px 0 0 2px;',
      '  background: var(--ink-secondary, #3e342e);',
      '  pointer-events: none;',
      '  z-index: 0;',
      '}',
      '#chubi-widget-poster {',
      '  position: absolute;',
      '  inset: 0;',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: contain;',
      '  pointer-events: none;',
      '  display: block;',
      '  opacity: 0.45;',
      '  filter: grayscale(0.75);',
      '  transition: opacity 0.28s ease, filter 0.28s ease;',
      '}',
      '#chubi-widget-wrap.is-live #chubi-widget-poster {',
      '  opacity: 0;',
      '  filter: none;',
      '}',
      '#chubi-widget-frame {',
      '  position: absolute;',
      '  inset: 0;',
      '  width: 100%;',
      '  height: 100%;',
      '  border: 0;',
      '  display: block;',
      '  background: transparent;',
      '  pointer-events: none;',
      '  opacity: 0;',
      '  transition: opacity 0.15s ease;',
      '}',
      '#chubi-widget-wrap.is-live #chubi-widget-frame {',
      '  opacity: 1;',
      '}',
      '#chubi-widget-hit {',
      '  position: absolute;',
      '  inset: 0;',
      '  z-index: 1;',
      '  cursor: progress;',
      '  touch-action: none;',
      '}',
      '#chubi-widget-wrap.is-live #chubi-widget-hit {',
      '  cursor: grab;',
      '}',
      '#chubi-widget-wrap.is-dragging #chubi-widget-hit {',
      '  cursor: grabbing;',
      '}',
      '#chubi-widget-wrap.is-collapsed #chubi-widget-frame,',
      '#chubi-widget-wrap.is-collapsed #chubi-widget-poster,',
      '#chubi-widget-wrap.is-collapsed #chubi-widget-hit {',
      '  display: none;',
      '}',
      '#chubi-widget-close {',
      '  position: absolute;',
      '  top: 14px;',
      '  right: 14px;',
      '  width: 20px;',
      '  height: 20px;',
      '  border: none;',
      '  border-radius: 999px;',
      '  background: rgba(28, 25, 23, 0.08);',
      '  color: var(--ink-secondary, #6b6560);',
      '  font-size: 13px;',
      '  line-height: 20px;',
      '  text-align: center;',
      '  padding: 0;',
      '  cursor: pointer;',
      '  opacity: 0;',
      '  transition: opacity 0.18s ease, background 0.15s ease, color 0.15s ease;',
      '  z-index: 2;',
      '}',
      '[data-theme="dark"] #chubi-widget-close {',
      '  background: rgba(255, 255, 255, 0.1);',
      '}',
      '#chubi-widget-wrap:hover #chubi-widget-close {',
      '  opacity: 0.72;',
      '}',
      '#chubi-widget-close:hover {',
      '  opacity: 1 !important;',
      '  background: rgba(28, 25, 23, 0.16);',
      '  color: var(--ink, #1c1917);',
      '}',
      '#chubi-widget-wrap.is-collapsed #chubi-widget-close {',
      '  display: none;',
      '}',
      '#chubi-widget-restore {',
      '  display: none;',
      '  position: absolute;',
      '  right: -22.5px;',
      '  top: 18.6px;',
      '  width: 74px;',
      '  height: 37px;',
      '  padding: 0;',
      '  border: none;',
      '  background: transparent;',
      '  cursor: pointer;',
      '  z-index: 1;',
      '  transform-origin: 52% 74%;',
      '  transform: rotate(-80deg);',
      '  will-change: transform;',
      '}',
      '#chubi-widget-restore img {',
      '  width: 100%;',
      '  height: 100%;',
      '  display: block;',
      '  object-fit: contain;',
      '  pointer-events: none;',
      '}',
      '#chubi-widget-wrap.is-collapsed #chubi-widget-restore {',
      '  display: block;',
      '}',
      '@media (max-width: 1199px) {',
      '  #chubi-widget-wrap:not(.is-collapsed) { width: 148px; height: 148px; left: calc(100vw - 156px); }',
      '}',
      '@media (max-width: 1119px) {',
      '  #chubi-widget-wrap { display: none !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function applyPosition(wrap, left, top) {
    if (wrap.querySelector('[data-chat-open]')) {
      left = Math.max(12, Math.min(left, window.innerWidth - wrap.offsetWidth));
      top = Math.max(0, Math.min(top, window.innerHeight - wrap.offsetHeight));
    }
    wrap.style.left = Math.round(left) + 'px';
    wrap.style.top = Math.round(top) + 'px';
    wrap.style.right = 'auto';
    wrap.style.bottom = 'auto';
    wrap.style.transform = 'none';
  }

  function mount() {
    var desktop = window.matchMedia('(min-width: ' + MIN_DESKTOP_WIDTH + 'px)');
    if (!desktop.matches) {
      desktop.addEventListener('change', mount, { once: true });
      return;
    }
    if (document.getElementById('chubi-widget-wrap')) return;

    injectStyles();

    var wrap = document.createElement('div');
    wrap.id = 'chubi-widget-wrap';
    wrap.setAttribute('data-clawd-ignore', 'true');
    wrap.setAttribute('data-site-effects-ignore', 'true');

    var poster = document.createElement('img');
    poster.id = 'chubi-widget-poster';
    poster.alt = '';
    poster.decoding = 'sync';
    poster.src = POSTER_SRC;

    var hit = document.createElement('div');
    hit.id = 'chubi-widget-hit';


    var closeBtn = document.createElement('button');
    closeBtn.id = 'chubi-widget-close';
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', '收起牛仔挂件');
    closeBtn.textContent = '×';

    var restoreBtn = document.createElement('button');
    restoreBtn.id = 'chubi-widget-restore';
    restoreBtn.type = 'button';
    restoreBtn.setAttribute('aria-label', '展开牛仔挂件');
    var peekImg = document.createElement('img');
    peekImg.src = HAT_SRC;
    peekImg.alt = '';
    restoreBtn.appendChild(peekImg);

    var frame = document.createElement('iframe');
    frame.id = 'chubi-widget-frame';
    frame.title = '西部牛仔 2.5D 挂件';
    frame.setAttribute('allowtransparency', 'true');

    var collapsed = false;
    var chat = document.querySelector('.site-chat__footer[data-chat-open]');
    var footer = chat && chat.parentNode;
    function syncChat() {
      if (!chat) return;
      var attached = desktop.matches && !collapsed;
      var target = attached ? wrap : footer;
      if (chat.parentNode !== target) target.appendChild(chat);
      if (attached && wrap.style.left) {
        var rect = wrap.getBoundingClientRect();
        applyPosition(wrap, rect.left, rect.top);
      }
    }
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
      syncChat();
      if (!collapsed) ensureFrameLoaded();
      try {
        localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
      } catch (_) {}
    }

    var HAT_REST = -80;
    var hatSpring = { angle: HAT_REST, vel: 0, dropY: 0, dropVel: 0, raf: 0, lastT: 0 };

    function stepHatSpring(now) {
      if (!hatSpring.lastT) hatSpring.lastT = now;
      var dt = Math.min(0.032, (now - hatSpring.lastT) / 1000);
      hatSpring.lastT = now;

      // Damped angular pendulum around the wall peg
      var acc = -145 * (hatSpring.angle - HAT_REST) - 6.0 * hatSpring.vel;
      hatSpring.vel += acc * dt;
      hatSpring.angle += hatSpring.vel * dt;

      // Subtle vertical settle onto the peg when first hung
      var yAcc = -240 * hatSpring.dropY - 14 * hatSpring.dropVel;
      hatSpring.dropVel += yAcc * dt;
      hatSpring.dropY += hatSpring.dropVel * dt;

      restoreBtn.style.transform =
        'translateY(' + hatSpring.dropY.toFixed(2) + 'px) rotate(' + hatSpring.angle.toFixed(2) + 'deg)';

      if (
        Math.abs(hatSpring.angle - HAT_REST) < 0.08 &&
        Math.abs(hatSpring.vel) < 0.15 &&
        Math.abs(hatSpring.dropY) < 0.08 &&
        Math.abs(hatSpring.dropVel) < 0.15
      ) {
        hatSpring.angle = HAT_REST;
        hatSpring.vel = 0;
        hatSpring.dropY = 0;
        hatSpring.dropVel = 0;
        hatSpring.raf = 0;
        hatSpring.lastT = 0;
        restoreBtn.style.transform = 'rotate(' + HAT_REST + 'deg)';
        return;
      }
      hatSpring.raf = window.requestAnimationFrame(stepHatSpring);
    }

    function kickHatSpring(startAngle, startVel, startDropY) {
      if (typeof startAngle === 'number') hatSpring.angle = startAngle;
      if (typeof startVel === 'number') hatSpring.vel = startVel;
      if (typeof startDropY === 'number') {
        hatSpring.dropY = startDropY;
        hatSpring.dropVel = 45;
      }
      if (!hatSpring.raf) {
        hatSpring.lastT = 0;
        hatSpring.raf = window.requestAnimationFrame(stepHatSpring);
      }
    }

    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setCollapsed(true);
      kickHatSpring(-98, 240, -7);
    });
    restoreBtn.addEventListener('pointerenter', function () {
      kickHatSpring(null, hatSpring.vel + 135, null);
    });
    restoreBtn.addEventListener('click', function () {
      setCollapsed(false);
    });

    var isLive = false;
    var queuedClick = null;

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
      } else {
        var r = wrap.getBoundingClientRect();
        var clickMsg = {
          type: 'chubi-click',
          u: (e.clientX - r.left) / Math.max(1, r.width),
          v: (e.clientY - r.top) / Math.max(1, r.height)
        };
        if (isLive && frame.contentWindow) {
          frame.contentWindow.postMessage(clickMsg, '*');
        } else {
          queuedClick = clickMsg;
        }
      }
    }

    hit.addEventListener('pointerup', finishDrag);
    hit.addEventListener('pointercancel', finishDrag);

    wrap.appendChild(poster);
    wrap.appendChild(frame);
    wrap.appendChild(hit);
    wrap.appendChild(closeBtn);
    wrap.appendChild(restoreBtn);
    document.body.appendChild(wrap);

    if (collapsed) {
      wrap.classList.add('is-collapsed');
    } else {
      // Poster is visible at 0ms immediately; boot WebGL iframe silently in background after paint
      window.setTimeout(ensureFrameLoaded, 50);
    }

    syncChat();
    if (chat) window.addEventListener('resize', syncChat);

    window.addEventListener('message', function (event) {
      if (event.source !== frame.contentWindow) return;
      if (event.data && event.data.type === 'chubi-ready') {
        isLive = true;
        wrap.classList.add('is-live');
        if (queuedClick && frame.contentWindow) {
          frame.contentWindow.postMessage(queuedClick, '*');
          queuedClick = null;
        }
      }
    });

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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
