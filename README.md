# 5-Minute Kanji website

Plain HTML and CSS, no build step. Serve the repo root with GitHub Pages
(Settings → Pages → Deploy from branch → `main` / root).

| Page | Path |
| --- | --- |
| Home + waitlist | `index.html` |
| Support | `support/index.html` |
| For WaniKani users | `wanikani/index.html` |
| For Anki users | `anki/index.html` |
| Privacy / Terms | `legal/privacy.html`, `legal/terms.html` |

Shared styles and scripts live in `assets/site.css` and `assets/site.js`.
Colors and fonts match the app (`lib/core/theme/` in the app repo).

## Waitlist (Kit)

The forms post to Kit form `10350727` (embed uid `6c2d7167f0`), set in
`KIT_FORM_ID` at the top of `assets/site.js`. The site keeps its own form design
instead of loading Kit's embed script. To switch forms, paste the new numeric ID
from the embed code (`app.kit.com/forms/<ID>/subscriptions`).

Optional: add a custom field with the key `ref` in Kit so the `?ref=` tag
(`?ref=reddit`, `?ref=wkforum`, …) is saved on each subscriber. The full signup
URL is also sent as `referrer`.

After someone confirms, Kit should redirect to `/confirmed/` (form settings →
Incentive → redirect to an external page). That page is set to `noindex`.

## Updating CSS or JS

Phones cache `assets/site.css` and `assets/site.js`. After changing either, bump the
`?v=` number on their links in every `index.html` so visitors get the new copy.

## Custom domain

Add a `CNAME` file containing the domain (for example `5minutekanji.com`) and set
the same domain under Settings → Pages. All links are relative, so the site works
both on the custom domain and on `*.github.io/<repo>/`.

## Launch day

Replace each `<form class="waitlist" …>` (hero, closing band, WaniKani and Anki
pages) with App Store and Google Play badges, and update the launch FAQ answers.
Update `llms.txt` too: it says the app is not out yet, and repeats the prices.

## Credits

Stroke-order paths in `assets/site.js` are from [KanjiVG](https://kanjivg.tagaini.net)
© Ulrich Apel, licensed CC BY-SA 3.0.
