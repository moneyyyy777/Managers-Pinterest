// One GA4 list per page and result mode. Never include a visitor's search text.
function trackCatalog(grid: HTMLElement) {
  const productList = grid.id === 'products-grid';
  const listId = location.pathname.replace(/^\/+|\/+$/g, '') || 'home';
  const kind = productList ? 'product' : listId === 'home' ? 'category' : 'collection';
  const selector = productList ? '.product-item' : 'a.collection-card';
  const cards = Array.from(grid.querySelectorAll<HTMLElement>(selector));
  const analytics = window as Window & { dataLayer?: unknown[] };
  function gtag(..._args: unknown[]) {
    (analytics.dataLayer ??= []).push(arguments);
  }

  function listContext() {
    return { collection: listId, item_list_id: listId, item_list_name: mode };
  }

  const seen = new Map<HTMLElement, Set<string>>();
  const positions = new Map<HTMLElement, number>();
  let observer: IntersectionObserver | undefined;
  let mode = 'all';

  function details(card: HTMLElement) {
    const link = card instanceof HTMLAnchorElement ? card : card.querySelector<HTMLAnchorElement>('a.product-card-copy');
    if (!link || !positions.has(card)) return;
    const slug = card.dataset.slug || link.pathname.replace(/^\/+|\/+$/g, '');
    const brand = !productList ? 'Artify Studio' : link.hostname === 'ko-fi.com' ? 'Ko-fi'
      : /(^|\.)pixelbuddha\.net$/.test(link.hostname) ? 'Pixelbuddha' : 'Creative Fabrica';
    const item = {
      item_id: slug, item_brand: brand, item_category: kind,
      item_list_id: listId, item_list_name: mode, index: positions.get(card),
    };
    return { item, product_slug: slug };
  }

  function refresh() {
    observer?.disconnect();
    positions.clear();
    mode = grid.dataset.listMode || 'all';
    // CSS order controls filtered/search results. Stable sort preserves ties.
    const shown = cards.filter(card => card.style.display !== 'none');
    if (productList && mode !== 'all') {
      shown.sort((a, b) => Number(a.style.order) - Number(b.style.order));
    }
    shown.forEach((card, i) => positions.set(card, i + 1));
    if (document.hidden || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver((entries, current) => {
      if (current !== observer || document.hidden) return;
      const items = [];
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.5) continue;
        const card = entry.target as HTMLElement;
        current.unobserve(card);
        const data = details(card);
        if (!data) continue;
        const key = mode + ':' + data.item.index;
        const history = seen.get(card) ?? new Set<string>();
        if (history.has(key)) continue;
        history.add(key);
        seen.set(card, history);
        items.push(data.item);
      }
      if (items.length) gtag('event', 'view_item_list', { ...listContext(), items });
    }, { threshold: 0.5 });
    shown.forEach(card => observer?.observe(card));
  }

  function select(event: MouseEvent) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest('a');
    const card = link?.closest<HTMLElement>(selector);
    if (!card || !link) return;
    const data = details(card);
    if (!data) return;
    const gallery = link.closest('.carousel-scroll-container');
    const image = gallery || target.closest('.collection-cover');
    const { item, ...context } = data;
    gtag('event', 'select_item', {
      ...listContext(), ...context, items: [item],
      offer_surface: image ? 'image' : target.closest('.product-card-action') ? 'cta' : 'copy',
      ...(gallery && { slide_number: Array.from(gallery.children).indexOf(link) + 1 }),
    });
  }

  grid.addEventListener('click', select);
  grid.addEventListener('auxclick', select);
  grid.addEventListener('catalog:updated', refresh);
  document.addEventListener('visibilitychange', refresh);
  refresh();
}

if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
  document.querySelectorAll<HTMLElement>('#products-grid, .category-grid').forEach(trackCatalog);
}
