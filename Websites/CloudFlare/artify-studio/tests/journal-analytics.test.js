import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { trackJournal } from '../src/scripts/journal-analytics.js';

test('GA4 only loads on the public storefront', () => {
    const layout = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
    const script = layout.match(/<script is:inline>([^<]*googletagmanager[^<]*)<\/script>/)[1];
    for (const hostname of ['localhost', '127.0.0.1', '[::1]', 'preview.pages.dev', 'artifystudio.cv', 'www.artifystudio.cv']) {
        const tags = [];
        const window = {};
        runInNewContext(script, {
            window, location: { hostname },
            document: { createElement: () => ({}), head: { append: tag => tags.push(tag) } },
        });
        const live = ['artifystudio.cv', 'www.artifystudio.cv'].includes(hostname);
        assert.equal(tags.length, live ? 1 : 0);
        if (live) {
            assert.equal(tags[0].src, 'https://www.googletagmanager.com/gtag/js?id=G-VWK8W88VNL');
            assert.equal(window.dataLayer[1][0], 'config');
            assert.equal(window.dataLayer[1][1], 'G-VWK8W88VNL');
        }
    }
});

test('journal counts each visible surface, lazy slides and first outbound action once per page', t => {
    const observed = new Set();
    const events = [];
    let intersect, refresh, visibility;
    globalThis.document = { hidden: true, addEventListener: (_, fn) => { visibility = fn; } };
    globalThis.IntersectionObserver = class {
        constructor(fn, options) { intersect = fn; assert.equal(options.threshold, 0.5); }
        observe(target) { observed.add(target); }
        unobserve(target) { observed.delete(target); }
        disconnect() { observed.clear(); }
    };
    globalThis.MutationObserver = class {
        constructor(fn) { refresh = fn; }
        observe() {}
    };
    t.after(() => {
        delete globalThis.document;
        delete globalThis.IntersectionObserver;
        delete globalThis.MutationObserver;
    });
    const copy = {}, cta = {}, cover = {}, gallery = { children: [cover] };
    const card = { querySelector: selector => ({
        '.product-card-copy > div:first-child': copy,
        '.product-card-action': cta,
        '.carousel-scroll-container': gallery,
    })[selector] };
    const context = { product_slug: 'magical-year-2027', collection: 'christmas/bundles' };
    const click = trackJournal(card, context, (_, name, data) => events.push({ name, data }));
    assert.equal(observed.size, 0);
    document.hidden = false;
    visibility();
    assert.equal(observed.size, 3);
    const show = (target, fraction = 0.5) => intersect([{ target, isIntersecting: true, intersectionRatio: fraction }]);
    show(cover, 0.49);
    assert.equal(events.length, 0);
    show(cover);
    show(copy);
    show(cta);
    gallery.children.push(...Array.from({ length: 7 }, () => ({})));
    refresh();
    assert.equal(observed.size, 7);
    show(cover);
    document.hidden = true;
    show(gallery.children[1]);
    document.hidden = false;
    visibility();
    show(gallery.children[7]);
    click({ ...context, offer_surface: 'image', slide_number: 8 });
    click({ ...context, offer_surface: 'cta' });
    assert.deepEqual(events.map(event => event.name), [
        'owl_post_image_view', 'owl_post_copy_view', 'owl_post_cta_view',
        'owl_post_image_view', 'owl_post_first_click',
    ]);
    assert.deepEqual(events.map(event => event.data.slide_number), [1, undefined, undefined, 8, 8]);
    assert.ok(events.every(({ data }) => data.product_slug === context.product_slug && data.collection === context.collection));
});
