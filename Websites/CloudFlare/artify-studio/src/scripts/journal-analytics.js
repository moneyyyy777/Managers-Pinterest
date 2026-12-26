// Each visible surface counts once per page, independent of gallery swipes and re-filtering.
export function trackJournal(card, context, gtag) {
    const gallery = card.querySelector('.carousel-scroll-container');
    const copy = card.querySelector('.product-card-copy > div:first-child');
    const cta = card.querySelector('.product-card-action');
    const seen = new Set();

    const observer = new IntersectionObserver(entries => {
        if (document.hidden) return;
        for (const { target, isIntersecting, intersectionRatio } of entries) {
            if (!isIntersecting || intersectionRatio < 0.5 || seen.has(target)) continue;
            const surface = target === cta ? 'cta' : target === copy ? 'copy' : 'image';
            const params = { ...context, offer_surface: surface };
            if (surface === 'image') {
                params.slide_number = Array.from(gallery.children).indexOf(target) + 1;
            }
            seen.add(target);
            observer.unobserve(target);
            gtag('event', 'owl_post_' + surface + '_view', params);
        }
    }, { threshold: 0.5 });

    function refresh() {
        observer.disconnect();
        if (document.hidden) return;
        for (const element of [cta, copy, ...gallery.children]) {
            if (element && !seen.has(element)) observer.observe(element);
        }
    }

    // ProductCard adds the remaining seven anchors on first interaction.
    const slides = new MutationObserver(refresh);
    slides.observe(gallery, { childList: true });
    document.addEventListener('visibilitychange', refresh);
    refresh();

    // Realtime can filter on eventName but not product_slug. Count only the first
    // outbound action per page here. select_item remains the source for all clicks.
    let opened = false;
    return click => {
        if (opened) return;
        opened = true;
        gtag('event', 'owl_post_first_click', click);
    };
}
