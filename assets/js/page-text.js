/**
 * page-text.js — lets the admin "Page Text" section replace any fixed text on a page.
 * Each text is keyed by page and original wording; nothing changes unless a value is saved.
 */
(function () {
  // Parts filled from product data, or already edited through their own admin fields
  var SKIP = 'script,style,noscript,svg,textarea,.story-stat__year,.stat-counter__num,.marquee,.timeline__list,#product-grid,#product-name-heading,' +
    '#product-description,#product-botanical,#product-category-badge,#breadcrumb-product,#pd-sticky-name,' +
    '#product-specs,#storage-grid,#packsizes-list,#applications-grid,#related-grid';
  var originals = new WeakMap();
  var replaced = new WeakSet();

  function norm(t) { return String(t).replace(/\s+/g, ' ').trim(); }

  function hash(t) {
    var h = 2166136261;
    for (var i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
    return (h >>> 0).toString(36);
  }

  function pageName() {
    if (document.querySelector('.not-found')) return '404';
    return (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
  }

  function each(fn) {
    var page = pageName();
    function group(el) { return el.closest('#navbar-root,#footer-root') ? 'common' : page; }
    function visit(node, el, original, set) {
      if (!/[\p{L}\p{N}]/u.test(original)) return;
      var g = group(el);
      fn('txt-' + g + '-' + hash(original), g, original, set, node);
    }
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || parent.closest(SKIP)) continue;
      if (!originals.has(node)) originals.set(node, node.data);
      (function (n, raw) {
        visit(n, n.parentElement, norm(raw), function (value) {
          n.data = raw.match(/^\s*/)[0] + value + raw.match(/\s*$/)[0];
          // A phone number or email that is a link must dial or write to the new value
          var link = n.parentElement.closest('a[href^="tel:"],a[href^="mailto:"]');
          if (link && value.replace(/\D/g, '').length > 4 && link.protocol === 'tel:') link.href = 'tel:' + value.replace(/[^\d+]/g, '');
          else if (link && /^\S+@\S+$/.test(value) && link.protocol === 'mailto:') link.href = 'mailto:' + value;
        });
      })(node, originals.get(node));
    }
    document.querySelectorAll('[placeholder]').forEach(function (el) {
      if (!originals.has(el)) originals.set(el, el.getAttribute('placeholder'));
      visit(el, el, norm(originals.get(el)), function (value) { el.setAttribute('placeholder', value); });
    });
  }

  function apply(data) {
    each(function (key, group, original, set, node) {
      if (data[key]) { set(data[key]); replaced.add(node); }
      else if (replaced.has(node)) { set(original); replaced.delete(node); } // cleared in the admin since the cached copy
    });
  }

  function saved() {
    try { return JSON.parse(localStorage.getItem('phatrade_cms') || '{}'); } catch (e) { return {}; }
  }

  window.PHATRADE_PAGE_TEXT = {
    list: function () {
      var out = [];
      each(function (key, group, original) { out.push([key, group, original]); });
      return out;
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    // Wait a tick so the injected header and footer are in place
    setTimeout(function () {
      apply(saved());
      if (window.PHATRADE_FB) window.PHATRADE_FB.readCMS(apply);
    }, 0);
  });
})();
