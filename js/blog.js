/* PM Designer Boutique - public blog interactions. */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  function notify(message) {
    var el = document.createElement('div');
    el.className = 'blog-toast';
    el.textContent = message;
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
    }, 2200);
  }

  function initLoadMore() {
    var btn = document.getElementById('blogLoadMore');
    var grid = document.getElementById('blogGrid');
    if (!btn || !grid) return;
    btn.addEventListener('click', function () {
      var hidden = grid.querySelectorAll('.blog-card--extra.is-hidden');
      var step = 6;
      for (var i = 0; i < Math.min(step, hidden.length); i++) {
        hidden[i].classList.remove('is-hidden');
      }
      var remaining = grid.querySelectorAll('.blog-card--extra.is-hidden');
      if (!remaining.length) btn.style.display = 'none';
    });
  }

  function initFilters() {
    var buttons = document.querySelectorAll('[data-blog-filter]');
    var grid = document.getElementById('blogGrid');
    if (!buttons.length || !grid) return;
    var hiddenBeforeFilter = null;
    var currentFilter = 'all';
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-blog-filter');
        if (value !== 'all' && currentFilter === 'all') {
          hiddenBeforeFilter = Array.prototype.slice.call(grid.querySelectorAll('.blog-card.is-hidden'));
        }
        Array.prototype.forEach.call(buttons, function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        var cards = grid.querySelectorAll('.blog-card');
        Array.prototype.forEach.call(cards, function (card) {
          var category = card.getAttribute('data-category') || 'General';
          if (value === 'all') {
            card.classList.remove('is-filtered-out');
            if (hiddenBeforeFilter) {
              card.classList.toggle('is-hidden', hiddenBeforeFilter.indexOf(card) !== -1);
            }
          } else {
            card.classList.toggle('is-filtered-out', category !== value);
            card.classList.remove('is-hidden');
          }
        });
        var loadMore = document.getElementById('blogLoadMore');
        if (loadMore) {
          if (value === 'all') {
            var stillHidden = hiddenBeforeFilter ? hiddenBeforeFilter.some(function (card) {
              return card.classList.contains('is-hidden');
            }) : false;
            loadMore.style.display = stillHidden ? '' : 'none';
          } else {
            loadMore.style.display = 'none';
          }
        }
        currentFilter = value;
      });
    });
  }

  function initCopyLinks() {
    var buttons = document.querySelectorAll('[data-copy-link]');
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-copy-link') || window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(function () { notify('Link copied'); }, function () { notify('Copy failed'); });
        } else {
          var input = document.createElement('textarea');
          input.value = value;
          document.body.appendChild(input);
          input.select();
          try { document.execCommand('copy'); notify('Link copied'); } catch (e) { notify('Copy failed'); }
          document.body.removeChild(input);
        }
      });
    });
  }

  /* During a deploy the host can briefly return an HTML fallback (200) for a
     new image URL. The browser caches it and shows a blank image. After the
     deploy the real file is available, so retry once with a fresh query. */
  function repairImages() {
    var selector = '.blog-card-media img, .blog-article-feature img, .blog-article-content img, .blog-gallery-item img';
    Array.prototype.forEach.call(document.querySelectorAll(selector), function (img) {
      if (img.getAttribute('data-blog-retry') === '1') return;
      function retry() {
        if (img.getAttribute('data-blog-retry') === '1') return;
        img.setAttribute('data-blog-retry', '1');
        var src = (img.getAttribute('src') || '').split('#')[0].split('?')[0];
        if (!src) return;
        img.src = src + '?retry=' + Date.now();
      }
      img.addEventListener('error', retry);
      if (img.complete && img.naturalWidth === 0) retry();
    });
  }

  /* Fallback: if data changes but pages were not regenerated, listing still renders. */
  function initFallback() {
    var grid = document.getElementById('blogGrid');
    var render = window.PMBlogRender;
    if (!grid || !render || grid.querySelector('.blog-card')) return;
    fetch('../data/blogs.json?v=' + Date.now())
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.blogs || !data.blogs.length) return;
        var posts = data.blogs.filter(function (p) { return p && p.status === 'published' && p.slug; });
        posts.sort(function (a, b) {
          return new Date(b.publishedAt || b.createdAt || 0) - new Date(a.publishedAt || a.createdAt || 0);
        });
        grid.innerHTML = posts.map(function (p, i) {
          return render.listingCard(p, '../').replace('class="blog-card"', 'class="blog-card' + (i >= 6 ? ' blog-card--extra is-hidden' : '') + '"');
        }).join('');
        grid.setAttribute('data-blog-total', posts.length);
        var count = document.querySelector('.blog-count');
        if (count) count.textContent = posts.length + ' ' + (posts.length === 1 ? 'story' : 'stories');
        var empty = document.querySelector('.blog-empty');
        if (empty) empty.style.display = 'none';

        var categories = [];
        posts.forEach(function (p) {
          var c = p.category || 'General';
          if (categories.indexOf(c) === -1) categories.push(c);
        });
        if (categories.length > 1 && !document.querySelector('.blog-filters')) {
          var filters = document.createElement('div');
          filters.className = 'blog-filters';
          filters.setAttribute('role', 'group');
          filters.setAttribute('aria-label', 'Filter blog posts');
          filters.innerHTML = '<button type="button" class="blog-filter-btn is-active" data-blog-filter="all">All Stories</button>' +
            categories.map(function (c) {
              return '<button type="button" class="blog-filter-btn" data-blog-filter="' + render.attr(c) + '">' + render.esc(c) + '</button>';
            }).join('');
          var head = document.querySelector('.blog-list-head');
          if (head && head.parentNode) head.parentNode.insertBefore(filters, head.nextSibling);
        }

        if (posts.length > 6 && !document.getElementById('blogLoadMore')) {
          var wrap = document.createElement('div');
          wrap.className = 'blog-load-more-wrap';
          wrap.innerHTML = '<button type="button" class="blog-load-more" id="blogLoadMore">Load More Stories <i class="fas fa-chevron-down"></i></button>';
          if (grid.parentNode) grid.parentNode.insertBefore(wrap, grid.nextSibling);
        }

        initLoadMore();
        initFilters();
        repairImages();
      })
      .catch(function () {});
  }

  ready(function () {
    initLoadMore();
    initFilters();
    initCopyLinks();
    repairImages();
    initFallback();
  });
})();
