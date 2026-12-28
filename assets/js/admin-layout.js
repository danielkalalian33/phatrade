/**
 * admin-layout.js — arranges the admin into one tab per website page.
 * It only moves the existing cards and fields, so their ids, saving and loading stay as they were.
 * Must run before window "load", when admin.html wires up the tab buttons.
 */
(function () {
  var main = document.getElementById('section-hero').parentNode;
  var nav = document.querySelector('.admin-nav');

  function byId(id) { return document.getElementById(id); }
  function cardsOf(section) { return Array.prototype.slice.call(byId('section-' + section).querySelectorAll('.admin-card')); }
  function cardWith(fieldId) { var f = byId(fieldId); return f && f.closest('.admin-card'); }

  // [card, friendly title] in the order the parts appear on the page
  function pick(section, index, title) { return [cardsOf(section)[index], title]; }
  function photos(title, ids) {
    var card = document.createElement('div'), grid = document.createElement('div'), h = document.createElement('h3');
    card.className = 'admin-card'; h.className = 'admin-card__title'; grid.className = 'admin-grid';
    ids.forEach(function (id) { grid.appendChild(byId(id).closest('.admin-field')); });
    var note = document.createElement('p');
    note.className = 'admin-hint'; note.textContent = 'Paste a public image link. Leave empty to keep the current photo.';
    card.appendChild(h); card.appendChild(note); card.appendChild(grid);
    return [card, title];
  }

  var TABS = [
    ['Home', [
      pick('hero', 0, 'Top banner — text and buttons'),
      pick('hero', 1, 'Top banner — small number badges'),
      [cardWith('hero-bg-input'), 'Top banner — background photo'],
      photos('Top banner — background photo link', ['img-hero-bg']),
      pick('marquee', 0, 'Moving text strip'),
      pick('about', 0, 'About the company'),
      pick('about', 1, 'Big numbers (stats)'),
      pick('home-features', 0, 'Why PHATRADE — 6 cards'),
      pick('cta-banner', 1, 'Global reach'),
      pick('cta-banner', 0, 'Bottom banner')
    ]],
    ['About', [
      pick('about-story', 0, 'Story 1 — The Foundation'),
      pick('about-story', 1, 'Story 2 — Manufacturing'),
      pick('about-story', 2, 'Story 3 — Our Mission'),
      pick('about-story', 3, 'Core values'),
      pick('timeline', 0, 'Timeline'),
      photos('Photos', ['img-about1', 'img-about2', 'img-about3', 'img-about4'])
    ]],
    ['Products', [
      pick('products-editor', 0, 'Edit a product (text and photo)'),
      pick('products-editor', 1, 'Product details'),
      pick('products-page', 0, 'Page heading'),
      pick('products-page', 1, 'Categories'),
      pick('why-phatrade', 0, '“Why source from PHATRADE” (on each product)'),
      pick('button-labels', 0, 'Button names')
    ]],
    ['Quality', [
      pick('quality-page', 0, 'Page heading'),
      pick('quality-page', 1, 'GC laboratory'),
      pick('gclab-detail', 0, 'GC lab — numbers'),
      pick('gclab-detail', 1, 'GC lab — what we test'),
      pick('quality-page', 2, 'Traceability — heading'),
      pick('traceability', 0, 'Traceability — 4 steps')
    ].concat(cardsOf('quality-certs').map(function (c) {
      return [c, 'Certificate — ' + c.querySelector('.admin-card__title').textContent.split('—')[1].trim()];
    }), [
      photos('Certificate logo links', ['img-cert-fssc', 'img-cert-iso22', 'img-cert-iso14', 'img-cert-iso45', 'img-cert-halal', 'img-cert-fda', 'img-cert-kosher', 'img-cert-sedex', 'img-cert-ecovadis'])
    ])],
    ['Sustainability', [
      pick('sustainability-page', 0, 'Top banner'),
      pick('sustainability-page', 1, 'Local sourcing'),
      pick('sus-farm', 0, 'Our farm'),
      pick('sustainability-page', 2, 'From farm to ingredient'),
      pick('sus-details', 0, '4 pillars')
    ]],
    ['Facilities', [
      pick('facilities-page', 0, 'Page heading'),
      pick('facilities-details', 0, 'Numbers strip'),
      pick('facilities-page', 1, 'Obour City'),
      pick('facilities-details', 1, 'Obour City — 5 capabilities'),
      pick('obour-keyfacts', 0, 'Obour City — key facts'),
      pick('facilities-page', 2, 'Sadat City'),
      pick('facilities-details', 2, 'Farm crops'),
      photos('Photos', ['img-fac-gallery1', 'img-fac-gallery2', 'img-fac-gallery3', 'img-obour-lab', 'img-obour-proc', 'img-obour-dist', 'img-sadat1', 'img-sadat2', 'img-sadat3'])
    ]],
    ['Applications', [
      pick('applications-page', 0, 'Page heading'),
      pick('applications-page', 1, 'Sectors — heading'),
      pick('applications-sectors', 0, '6 sector cards')
    ]],
    ['Contact', [
      pick('contact-info', 0, 'Phone, email, address, social links'),
      pick('contact-page', 0, 'Page heading'),
      pick('form-headings', 0, 'Contact form headings'),
      pick('contact-page', 1, 'Questions — first two'),
      pick('faq-all', 0, 'Questions — all 7')
    ]],
    ['Settings', [
      [cardWith('logo-preview'), 'Logo'],
      photos('Logo link', ['img-logo']),
      pick('footer-nav', 0, 'Footer'),
      pick('footer-nav', 1, 'Menu names'),
      pick('seo-pages', 0, 'Google search titles'),
      pick('page-404', 0, '“Page not found” page'),
      pick('password', 0, 'Change password')
    ]]
  ];

  function open(card, yes) {
    card.classList.toggle('is-open', yes);
    var h = card.querySelector('.admin-card__title');
    if (h && h.hasAttribute('aria-expanded')) h.setAttribute('aria-expanded', String(yes));
  }

  var oldSections = Array.prototype.slice.call(document.querySelectorAll('.admin-section'));
  nav.textContent = '';
  TABS.forEach(function (tab, i) {
    var name = tab[0];
    var section = document.createElement('section');
    section.id = 'section-' + name; section.className = 'admin-section';
    if (i) section.style.display = 'none';
    tab[1].forEach(function (entry) {
      var card = entry[0];
      if (!card) return;
      var h = card.querySelector('.admin-card__title');
      // The product editor keeps its own title, which shows the product name
      if (card.id !== 'prod-edit-card') h.textContent = entry[1];
      if (card.id !== 'prod-edit-card' && !card.querySelector('#prod-selector')) {
        card.classList.add('is-collapsible');
        h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-expanded', 'false');
        h.addEventListener('click', function () { open(card, !card.classList.contains('is-open')); });
        h.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); h.click(); }
        });
      }
      section.appendChild(card);
    });
    var other = document.createElement('div');
    other.id = 'tabtext-' + name;
    section.appendChild(other);
    main.appendChild(section);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'admin-nav__item' + (i ? '' : ' active');
    btn.setAttribute('data-section', name);
    btn.textContent = name;
    nav.appendChild(btn);
  });
  oldSections.forEach(function (s) { s.parentNode.removeChild(s); });
  byId('section-title').textContent = TABS[0][0];

  // Search: type words seen on the site and jump to the box that holds them
  var search = document.createElement('div');
  search.className = 'admin-search';
  search.innerHTML = '<input type="search" id="admin-search" placeholder="Search text to edit…" aria-label="Search text to edit"/><div id="admin-search-results"></div>';
  nav.parentNode.insertBefore(search, nav);
  var input = byId('admin-search'), results = byId('admin-search-results');

  function labelOf(field) {
    var wrap = field.closest('.admin-field'), l = wrap && wrap.querySelector('label');
    return l ? l.textContent.trim() : (field.getAttribute('aria-label') || '').slice(0, 40);
  }
  function goTo(field, tabName) {
    nav.querySelector('[data-section="' + tabName + '"]').click();
    var card = field.closest('.admin-card');
    if (card) open(card, true);
    var d = field.closest('details');
    while (d) { d.open = true; d = d.parentNode.closest('details'); }
    field.scrollIntoView({ block: 'center' });
    field.focus({ preventScroll: true });
    field.classList.add('admin-found');
    setTimeout(function () { field.classList.remove('admin-found'); }, 3000);
  }
  input.addEventListener('input', function () {
    var q = input.value.trim().toLowerCase();
    results.textContent = '';
    if (q.length < 2) return;
    var count = 0;
    TABS.forEach(function (tab) {
      Array.prototype.forEach.call(byId('section-' + tab[0]).querySelectorAll('input[type=text], input[type=url], input[type=email], textarea'), function (field) {
        if (count >= 12 || field.closest('#prod-edit-card')) return;
        var label = labelOf(field), card = field.closest('.admin-card');
        var title = card && card.querySelector('.admin-card__title');
        var where = tab[0] + (title ? ' › ' + title.textContent : ' › Other text');
        if ((label + ' ' + field.value + ' ' + (title ? title.textContent : '')).toLowerCase().indexOf(q) === -1) return;
        var b = document.createElement('button');
        b.type = 'button';
        var strong = document.createElement('strong'), small = document.createElement('span');
        strong.textContent = where;
        small.textContent = field.value.slice(0, 60) || label;
        b.appendChild(strong); b.appendChild(small);
        b.addEventListener('click', function () { goTo(field, tab[0]); results.textContent = ''; input.value = ''; });
        results.appendChild(b);
        count++;
      });
    });
    if (!count) results.textContent = 'Nothing found';
  });
})();
