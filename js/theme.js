(function () {
  'use strict';

  var NOISE = '-+<>/[]!_';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isZh = document.documentElement.lang.toLowerCase().indexOf('zh') === 0;

  // --- mode toggle: builder <-> employee -----------------------------------
  var toggle = document.getElementById('mode-toggle');
  if (toggle) {
    var knob = toggle.querySelector('.mode-toggle__switch');
    var label = toggle.querySelector('.mode-toggle__label');
    var stored = null;
    try {
      stored = window.localStorage.getItem('carver-mode');
      if (stored === 'builder' || stored === 'employee') {
        window.localStorage.removeItem('eishan-mode');
      } else {
        var legacyMode = window.localStorage.getItem('eishan-mode');
        if (legacyMode === 'builder' || legacyMode === 'employee') {
          stored = legacyMode;
          window.localStorage.setItem('carver-mode', legacyMode);
          window.localStorage.removeItem('eishan-mode');
        }
      }
    } catch (e) {}

    var apply = function (mode) {
      var employee = mode === 'employee';
      document.body.setAttribute('data-mode', employee ? 'employee' : 'builder');
      knob.classList.toggle('active', employee);
      label.textContent = employee ? (isZh ? '职员模式' : 'EMPLOYEE MODE') : (isZh ? '创作模式' : 'BUILDER MODE');
      toggle.setAttribute('aria-checked', employee ? 'true' : 'false');
    };

    var flip = function () {
      var next = document.body.getAttribute('data-mode') === 'employee' ? 'builder' : 'employee';
      apply(next);
      try {
        window.localStorage.setItem('carver-mode', next);
      } catch (e) {}
    };

    apply(stored === 'employee' ? 'employee' : 'builder');
    toggle.addEventListener('click', flip);
    toggle.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        flip();
      }
    });
  }

  var postBack = document.querySelector('[data-post-back]');
  if (postBack) {
    postBack.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey || !document.referrer ||
        window.history.length <= 1) return;
      var previous = new URL(document.referrer);
      var home = new URL(postBack.href);
      var relative = previous.pathname.startsWith(home.pathname)
        ? previous.pathname.slice(home.pathname.length)
        : null;
      if (previous.origin === home.origin &&
        (relative === '' || relative === 'index.html' || /^page\/[1-9]\d*\/(index\.html)?$/.test(relative))) {
        event.preventDefault();
        window.history.back();
      }
    });
  }

  // --- scramble reveal for accent words -----------------------------------
  var heroRotation = document.querySelector('[data-hero-rotation]');
  var accentTimer = null;
  var startScramble = function (el) {
    var target = el.getAttribute('data-text') || el.textContent;
    var frame = 0;
    var timer = window.setInterval(function () {
      var out = target
        .split('')
        .map(function (ch, i) {
          if (i < frame) return ch;
          return NOISE[Math.floor(Math.random() * NOISE.length)];
        })
        .join('');
      el.textContent = out;
      frame += 0.1;
      if (frame >= target.length) {
        el.textContent = target;
        window.clearInterval(timer);
      }
    }, 16);
    return timer;
  };
  if (!reduceMotion) {
    Array.prototype.forEach.call(document.querySelectorAll('.scramble'), function (el) {
      if (heroRotation && heroRotation.contains(el)) {
        if (!el.closest('.hero__detail.is-current')) return;
        accentTimer = startScramble(el);
      } else {
        startScramble(el);
      }
    });
  }

  // Each new tagline appears fully, with the same accent reveal as the first.
  if (heroRotation && !reduceMotion) {
    var lines = heroRotation.querySelectorAll('.hero__detail');
    var interval = Math.max(2500, Number(heroRotation.getAttribute('data-interval')) || 6500);
    var currentLine = 0;
    var rotationTimer = null;
    var finishAccent = function () {
      if (accentTimer !== null) {
        window.clearInterval(accentTimer);
        accentTimer = null;
      }
      var accent = lines[currentLine].querySelector('.scramble');
      if (accent) accent.textContent = accent.getAttribute('data-text') || accent.textContent;
    };
    var schedule = function () {
      if (document.hidden) return;
      rotationTimer = window.setTimeout(function () {
        rotationTimer = null;
        finishAccent();
        lines[currentLine].classList.remove('is-current');
        lines[currentLine].setAttribute('aria-hidden', 'true');
        currentLine = (currentLine + 1) % lines.length;
        lines[currentLine].classList.add('is-current');
        lines[currentLine].removeAttribute('aria-hidden');
        var accent = lines[currentLine].querySelector('.scramble');
        if (accent) accentTimer = startScramble(accent);
        schedule();
      }, interval);
    };
    schedule();
    document.addEventListener('visibilitychange', function () {
      if (rotationTimer) window.clearTimeout(rotationTimer);
      rotationTimer = null;
      finishAccent();
      schedule();
    });
  }

  // --- wrap wide tables so they scroll instead of overflowing -------------
  var tables = document.querySelectorAll('.writing-content table');
  Array.prototype.forEach.call(tables, function (t) {
    if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('table-scroll')) return;
    if (t.closest('figure.highlight')) return;
    var scroller = document.createElement('div');
    scroller.className = 'table-scroll';
    t.parentNode.insertBefore(scroller, t);
    scroller.appendChild(t);
  });

  // Fixed-height vertical ticket stub that slides open horizontally to the right with zero jitter.
  var rewardDrawer = document.querySelector('[data-reward-drawer]');
  if (rewardDrawer) {
    var spine = rewardDrawer.querySelector('.writing-reward__spine');
    var panel = rewardDrawer.querySelector('.writing-reward__panel');
    if (spine && panel) {
      var toggleReward = function (nextOpen) {
        var open = typeof nextOpen === 'boolean' ? nextOpen : !rewardDrawer.classList.contains('is-open');
        rewardDrawer.classList.toggle('is-open', open);
        spine.setAttribute('aria-expanded', open ? 'true' : 'false');
        panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      };
      spine.addEventListener('click', function () { toggleReward(); });
      document.addEventListener('click', function (event) {
        if (rewardDrawer.classList.contains('is-open') && !rewardDrawer.contains(event.target)) {
          toggleReward(false);
        }
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && rewardDrawer.classList.contains('is-open')) {
          toggleReward(false);
          spine.focus();
        }
      });
    }
  } else {
    // Fallback for native <details> reward widget.
    var reward = document.querySelector('.writing-reward');
    if (reward && !reduceMotion && reward.animate) {
      var rewardSummary = reward.querySelector('summary');
      var rewardContent = reward.querySelector('.writing-reward__content');
      if (rewardSummary && rewardContent) {
        var rewardAnimation = null;
        var rewardExpanded = reward.open;

        rewardSummary.addEventListener('click', function (event) {
          event.preventDefault();
          var from = reward.getBoundingClientRect().height;
          if (rewardAnimation) rewardAnimation.cancel();
          rewardAnimation = null;
          reward.style.height = from + 'px';
          reward.style.overflow = 'hidden';

          rewardExpanded = !rewardExpanded;
          if (rewardExpanded) reward.open = true;
          var border = reward.offsetHeight - reward.clientHeight;
          var to = rewardSummary.offsetHeight + border + (rewardExpanded ? rewardContent.scrollHeight : 0);
          var animation = reward.animate(
            [{ height: from + 'px' }, { height: to + 'px' }],
            { duration: 260, easing: 'ease-out', fill: 'forwards' }
          );
          rewardAnimation = animation;
          animation.onfinish = function () {
            if (rewardAnimation !== animation) return;
            reward.style.height = to + 'px';
            animation.cancel();
            rewardAnimation = null;
            if (!rewardExpanded) reward.open = false;
            reward.style.height = '';
            reward.style.overflow = '';
          };
        });
      }
    }
  }

  // Article utilities use the rendered content, so no extra library is needed.
  var content = document.querySelector('.writing-content');
  if (content) {
    Array.prototype.forEach.call(content.querySelectorAll('p'), function (paragraph) {
      var images = paragraph.querySelectorAll('img');
      if (!images.length) return;
      if (!paragraph.textContent.trim()) {
        paragraph.classList.add('media-paragraph');
        return;
      }
      Array.prototype.forEach.call(images, function (image) {
        var item = image.parentElement === paragraph ? image : image.parentElement;
        var previous = item.previousElementSibling;
        if (item.parentElement === paragraph &&
            (image.hasAttribute('align') || parseInt(image.getAttribute('width'), 10) > 64 ||
             (previous && (previous.tagName === 'BR' ||
               previous.classList.contains('media-image') || previous.querySelector('img.media-image'))))) {
          image.classList.add('media-image');
        }
      });
    });

    Array.prototype.forEach.call(content.querySelectorAll('figure.highlight, pre:not(figure.highlight pre)'), function (block) {
      var source = block.matches('figure.highlight') ? block.querySelector('.code pre') : block;
      if (!source) return;
      var code = source.innerText || source.textContent;
      var frame = document.createElement('div');
      frame.className = 'code-frame';
      var toolbar = document.createElement('div');
      toolbar.className = 'code-frame__toolbar';
      var caption = block.querySelector('figcaption');
      if (caption) {
        toolbar.appendChild(caption);
      } else {
        var label = document.createElement('span');
        label.className = 'code-frame__language';
        label.textContent = block.matches('figure.highlight')
          ? (Array.prototype.slice.call(block.classList).filter(function (name) { return name !== 'highlight'; })[0] || (isZh ? '代码' : 'Code'))
          : (isZh ? '代码' : 'Code');
        toolbar.appendChild(label);
      }
      var button = document.createElement('button');
      button.className = 'code-copy';
      button.type = 'button';
      button.title = isZh ? '复制代码' : 'Copy code';
      button.setAttribute('aria-label', button.title);
      button.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect class="code-copy__copy" x="8" y="8" width="11" height="11" rx="1"></rect><path class="code-copy__copy" d="M5 16H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v1"></path><path class="code-copy__check" d="m4 12 5 5L20 6"></path></svg>';
      var status = document.createElement('span');
      status.className = 'code-copy__status';
      status.setAttribute('aria-live', 'polite');
      button.appendChild(status);
      var resetTimer;
      button.addEventListener('click', function () {
        navigator.clipboard.writeText(code).then(function () {
          button.classList.add('is-copied');
          button.classList.remove('is-error');
          button.title = isZh ? '已复制' : 'Copied';
          button.setAttribute('aria-label', button.title);
          status.textContent = button.title;
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(reset, 1800);
        }, function () {
          button.classList.add('is-error');
          button.classList.remove('is-copied');
          button.title = isZh ? '复制失败' : 'Copy failed';
          button.setAttribute('aria-label', button.title);
          status.textContent = button.title;
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(reset, 1800);
        });
      });
      function reset() {
        button.classList.remove('is-copied', 'is-error');
        button.title = isZh ? '复制代码' : 'Copy code';
        button.setAttribute('aria-label', button.title);
        status.textContent = '';
      }
      var scroller = document.createElement('div');
      scroller.className = 'code-frame__scroll';
      block.parentNode.insertBefore(frame, block);
      frame.appendChild(toolbar);
      frame.appendChild(scroller);
      toolbar.appendChild(button);
      scroller.appendChild(block);
    });

    var canZoom = function (image) {
      return image && image.hasAttribute('data-inline-zoom') &&
        !image.closest('a, button, .aplayer, .bb-channel-portable, .token-usage-app');
    };
    var labelZoom = function (image, expanded) {
      image.setAttribute('aria-expanded', String(expanded));
      image.setAttribute('aria-label', (expanded ? '缩小图片' : '放大图片') +
        (image.alt ? '：' + image.alt : ''));
    };
    Array.prototype.forEach.call(content.querySelectorAll('img'), function (image) {
      if (image.closest('a, button, .aplayer, .bb-channel-portable, .token-usage-app') ||
          image.getAttribute('data-image-state') === 'off') return;
      var onLoad = function () {
        if (!image.naturalWidth) return;
        image.setAttribute('data-image-state', 'loaded');
        image.tabIndex = 0;
        image.setAttribute('role', 'button');
        image.setAttribute('data-inline-zoom', '');
        labelZoom(image, false);
      };
      var onError = function () {
        image.setAttribute('data-image-state', 'error');
        image.removeAttribute('data-inline-zoom');
        image.removeAttribute('role');
        image.removeAttribute('aria-expanded');
        image.removeAttribute('aria-label');
        image.removeAttribute('tabindex');
        var link = document.createElement('a');
        link.href = image.currentSrc || image.src;
        link.textContent = '打开原图：' + (image.alt || '图片暂时不可用');
        link.setAttribute('data-image-original', '');
        image.insertAdjacentElement('afterend', link);
      };
      image.setAttribute('data-image-state', 'loading');
      image.addEventListener('load', onLoad, { once: true });
      image.addEventListener('error', onError, { once: true });
      if (image.complete) {
        if (image.naturalWidth) onLoad();
        else onError();
      }
    });
    var toggleZoom = function (image) {
      var expanded = image.classList.toggle('is-expanded');
      labelZoom(image, expanded);
    };
    content.addEventListener('click', function (event) {
      var image = event.target.closest('img');
      if (canZoom(image)) toggleZoom(image);
    });
    content.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      var image = event.target.closest('img');
      if (!canZoom(image)) return;
      event.preventDefault();
      toggleZoom(image);
    });
  }

  var backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    var updateBackToTop = function () {
      backToTop.hidden = window.scrollY < 450;
    };
    updateBackToTop();
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
    });
  }

  var stickyHeader = document.querySelector('.site-header, .writing-topbar');
  if (stickyHeader) {
    var pageHeading = document.querySelector('.writing-title, .hero__name');
    var contextBtn = stickyHeader.querySelector('[data-sticky-title]');
    var contextText = contextBtn ? contextBtn.querySelector('.site-nav__context-title') : null;
    var headingTitle = pageHeading ? pageHeading.textContent.replace(/\s+/g, ' ').trim() : '';
    if (contextBtn && contextText && headingTitle) {
      contextText.textContent = headingTitle;
      contextBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
      });
    }

    var lastScrollY = window.scrollY;
    var scrollAnchorY = lastScrollY;
    var scrollDir = 'down';
    var DIR_THRESHOLD = 12;
    var stickyTicking = false;

    var updateStickyHeader = function () {
      stickyTicking = false;
      var currentY = Math.max(0, window.scrollY);
      var stuck = currentY > 12;
      stickyHeader.classList.toggle('is-stuck', stuck);

      if (currentY <= 12) {
        scrollDir = 'up';
        scrollAnchorY = currentY;
      } else if (currentY > lastScrollY) {
        if (scrollDir === 'up') {
          if (currentY - scrollAnchorY >= DIR_THRESHOLD) {
            scrollDir = 'down';
            scrollAnchorY = currentY;
          }
        } else {
          scrollAnchorY = currentY;
        }
      } else if (currentY < lastScrollY) {
        if (scrollDir === 'down') {
          if (scrollAnchorY - currentY >= DIR_THRESHOLD) {
            scrollDir = 'up';
            scrollAnchorY = currentY;
          }
        } else {
          scrollAnchorY = currentY;
        }
      }
      lastScrollY = currentY;

      var showContext = false;
      if (pageHeading) {
        var headerBottom = stickyHeader.getBoundingClientRect().bottom;
        var headingRect = pageHeading.getBoundingClientRect();
        if (!reduceMotion) {
          var fadeStart = headerBottom + 20;
          var fadeEnd = headerBottom - Math.max(24, headingRect.height * 0.45);
          if (stuck && headingRect.top < fadeStart) {
            var progress = Math.max(0, Math.min(1, (fadeStart - headingRect.top) / Math.max(1, fadeStart - fadeEnd)));
            pageHeading.style.opacity = String((1 - progress * 0.88).toFixed(3));
          } else if (pageHeading.style.opacity) {
            pageHeading.style.opacity = '';
          }
        }
        var pastHeading = stuck && headingRect.bottom <= headerBottom + 4;
        showContext = Boolean(contextBtn && headingTitle && pastHeading && scrollDir === 'down');
      }

      stickyHeader.classList.toggle('is-reading', showContext);
      if (contextBtn) {
        contextBtn.setAttribute('aria-hidden', showContext ? 'false' : 'true');
        contextBtn.tabIndex = showContext ? 0 : -1;
      }
    };
    var requestStickyUpdate = function () {
      if (stickyTicking) return;
      stickyTicking = true;
      window.requestAnimationFrame(updateStickyHeader);
    };
    updateStickyHeader();
    window.addEventListener('scroll', requestStickyUpdate, { passive: true });
    window.addEventListener('resize', requestStickyUpdate, { passive: true });
  }

})();
