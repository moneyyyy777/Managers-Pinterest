window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
gtag('js', new Date());
gtag('config', 'G-VWK8W88VNL', { content_group: 'artify_telegram_landing' });

document.querySelectorAll('[data-placement]').forEach((link) => {
  link.addEventListener('click', () => {
    gtag('event', 'telegram_landing_click', {
      placement: link.dataset.placement,
      link_url: link.href,
    });
  });
});

if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  loadScrollMotion();
}

async function loadScrollMotion() {
  try {
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
      import('https://cdn.jsdelivr.net/npm/gsap@3.13.0/+esm'),
      import('https://cdn.jsdelivr.net/npm/gsap@3.13.0/ScrollTrigger/+esm'),
    ]);
    gsap.registerPlugin(ScrollTrigger);
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.hero-art img', { y: 14, rotate: -4, duration: 0.85, ease: 'power2.out', clearProps: 'transform' });
      gsap.from('.closing-copy', {
        opacity: 0.5,
        y: 10,
        scrollTrigger: { trigger: '.closing', start: 'top 96%', end: 'top 70%', scrub: true },
      });
      gsap.utils.toArray('.find').forEach((card, index) => {
        gsap.from(card, {
          y: 10 + index * 8,
          scrollTrigger: { trigger: card, start: 'top 97%', end: 'top 75%', scrub: true },
        });
      });
    });
  } catch {
    // The content and the Telegram links work without the optional animation.
  }
}
