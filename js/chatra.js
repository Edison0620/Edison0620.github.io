(function () {
  'use strict';

  var buttons = document.querySelectorAll('[data-chat-open]');
  if (!buttons.length) return;
  var loading = false;
  var loaded = false;
  var pendingOpen = false;
  var openingTimer = 0;
  var watchedPanel = null;
  var panelObserver = null;
  var bodyObserver = null;
  var setBusy = function (busy) {
    buttons.forEach(function (button) {
      if (busy) button.setAttribute('aria-busy', 'true');
      else button.removeAttribute('aria-busy');
    });
  };
  var setOpening = function (opening) {
    if (openingTimer && typeof clearTimeout === 'function') {
      clearTimeout(openingTimer);
      openingTimer = 0;
    }
    if (document.documentElement.classList) {
      if (opening) document.documentElement.classList.add('carver-chat-opening');
      else document.documentElement.classList.remove('carver-chat-opening');
    }
    buttons.forEach(function (button) {
      if (opening) button.setAttribute('data-chat-opening', 'true');
      else button.removeAttribute('data-chat-opening');
    });
    if (opening && typeof setTimeout === 'function') {
      openingTimer = setTimeout(function () {
        openingTimer = 0;
        setOpening(false);
      }, 8000);
    }
  };

  function isPanelExpanded(panel) {
    return Boolean(
      panel &&
      panel.classList &&
      panel.classList.contains('chatra--expanded') &&
      !panel.classList.contains('chatra--transparent')
    );
  }

  function syncExpanded(open) {
    if (open) setOpening(false);
    if (document.documentElement.classList) {
      if (open) document.documentElement.classList.add('carver-chat-open');
      else document.documentElement.classList.remove('carver-chat-open');
    }
    buttons.forEach(function (button) {
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && document.activeElement === button && typeof button.blur === 'function') {
        button.blur();
      }
    });
  }

  function bindPanel() {
    if (typeof document.getElementById !== 'function') return;
    var panel = document.getElementById('chatra');
    if (panel !== watchedPanel) {
      if (panelObserver) {
        panelObserver.disconnect();
        panelObserver = null;
      }
      watchedPanel = panel;
      if (panel && typeof MutationObserver === 'function') {
        panelObserver = new MutationObserver(function () {
          syncExpanded(isPanelExpanded(panel));
        });
        panelObserver.observe(panel, { attributes: true, attributeFilter: ['class'] });
      }
    }
    syncExpanded(isPanelExpanded(panel));
  }

  function watchChatra() {
    bindPanel();
    if (!bodyObserver && typeof MutationObserver === 'function' && document.body) {
      bodyObserver = new MutationObserver(bindPanel);
      bodyObserver.observe(document.body, { childList: true });
    }
  }

  function colors() {
    return {
      buttonBg: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),
      buttonText: document.documentElement.getAttribute('data-theme') === 'dark' ? '#101311' : '#fff'
    };
  }

  function loadChatra() {
    if (loading || loaded) return;
    loading = true;
    window.ChatraID = buttons[0].getAttribute('data-chatra-id');
    window.ChatraSetup = {
      customWidgetButton: '[data-chat-open]',
      buttonPosition: window.innerWidth <= 800 ? 'lt' : 'br',
      colors: colors()
    };
    var script = document.createElement('script');
    script.src = 'https://call.chatra.io/chatra.js';
    script.async = true;
    script.onload = function () {
      if (typeof window.Chatra !== 'function') {
        script.onerror();
        return;
      }
      loaded = true;
      loading = false;
      setBusy(false);
      watchChatra();
      if (pendingOpen) {
        pendingOpen = false;
        window.Chatra('openChat', true);
      }
    };
    script.onerror = function () {
      script.remove();
      loading = false;
      pendingOpen = false;
      setBusy(false);
      setOpening(false);
    };
    document.head.appendChild(script);
  }

  function updateColors() {
    var palette = colors();
    if (window.ChatraSetup) window.ChatraSetup.colors = palette;
    if (loaded && typeof window.Chatra === 'function') window.Chatra('setColors', palette);
  }
  document.addEventListener('carver:accentchange', updateColors);
  document.addEventListener('carver:themechange', updateColors);

  buttons.forEach(function (button) {
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('pointerenter', loadChatra);
    button.addEventListener('focus', loadChatra);
    button.addEventListener('click', function () {
      setOpening(true);
      if (loaded) {
        window.Chatra('openChat', true);
        return;
      }
      pendingOpen = true;
      setBusy(true);
      loadChatra();
    });
  });
})();
