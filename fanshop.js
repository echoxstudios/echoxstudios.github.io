// Tofinns Journey fan shop: renders products from assets/fanshop/catalog.json.
// Checkout is a Stripe Payment Link per product (hosted by Stripe); this page never handles card data or keys.
(() => {
  const root = document.getElementById('fanshop');
  if (!root) return;
  const list = root.querySelector('[data-fanshop-products]');
  const STRIPE_LINK = /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_]+$/;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };

  const price = (cents, currency) =>
    new Intl.NumberFormat('en-IE', { style: 'currency', currency }).format(cents / 100);

  const card = (p, catalog) => {
    const item = el('article', 'fanshop-product');
    if (p.image) {
      const img = el('img', 'fanshop-product-image');
      img.src = p.image; img.alt = p.image_alt || p.name; img.loading = 'lazy';
      item.append(img);
    }
    item.append(el('h4', 'fanshop-product-name', p.name));
    if (p.description) item.append(el('p', 'fanshop-product-desc', p.description));
    const row = el('div', 'fanshop-product-row');
    if (Number.isInteger(p.price_cents)) row.append(el('span', 'fanshop-product-price', price(p.price_cents, catalog.currency)));
    if (catalog.open && STRIPE_LINK.test(p.stripe_payment_link || '')) {
      const buy = el('a', 'button', 'Buy');
      buy.href = p.stripe_payment_link; buy.rel = 'noopener';
      row.append(buy);
    } else {
      row.append(el('span', 'fanshop-soon', 'Coming soon'));
    }
    item.append(row);
    return item;
  };

  fetch('assets/fanshop/catalog.json', { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(catalog => {
      const products = (catalog.products || []).filter(p => p && p.name && p.category);
      for (const c of catalog.categories || []) {
        const items = products.filter(p => p.category === c.id);
        const status = root.querySelector(`[data-fanshop-status="${c.id}"]`);
        if (!items.length) continue;
        if (status) status.textContent = items.length === 1 ? '1 item' : `${items.length} items`;
        if (!list) continue;
        const group = el('section', 'fanshop-group');
        group.id = `fanshop-${c.id}`;
        group.append(el('h3', 'fanshop-group-title', c.name));
        const grid = el('div', 'fanshop-grid');
        items.forEach(p => grid.append(card(p, catalog)));
        group.append(grid);
        list.append(group);
      }
    })
    .catch(() => { /* categories stay as "Coming soon" */ });
})();
