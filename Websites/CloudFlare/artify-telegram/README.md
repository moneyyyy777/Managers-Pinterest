# Artify Studio on Telegram

Static landing page. Run `python3 -m http.server 4392` from this folder, then open `http://localhost:4392/`.

All links in `index.html` use the Telegram invitation supplied for this landing-page test. The existing GA4 property receives `telegram_landing_click` with `placement` identifying the link clicked. This measures clicks; the Telegram invite statistics measure joins. After publishing, tag incoming Pinterest links with UTM parameters to compare campaigns.

Publish this directory as a standalone static site when ready. The logo, mascot, fonts and icons are served locally. Scroll motion is optional and loads GSAP on browsers that allow motion. Neither the channel links nor the page content depend on it.
