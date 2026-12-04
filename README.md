# JN design website

Plain HTML, CSS and JS in three languages. No Lovable, no Node.

- `site/` is the finished website, and the only folder you publish. English (the default) is in `site/`, Finnish in `site/fi/`, Swedish in `site/sv/`.
- `site/demos/g-class/` holds the G-Class demo. Put new demos in `site/demos/<name>/` and add a card for each one to `src/templates/work.html`.
- `src/` holds the page templates (`templates/`) and all the text (`strings/fi.json`, `sv.json`, `en.json`).

## Change text or prices
1. Edit the text in `src/strings/fi.json`, `sv.json` and `en.json`.
2. Rebuild the pages. In PowerShell:

       powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\jn-design\src\build.ps1"

Styles are in `site/assets/css/style.css` and need no rebuild.

## Finnish local search pages
`site/fi/kotisivut-*.html` are Finnish-only pages for searches like "kotisivut yritykselle Helsinki", one per business type. Their text is in `src/strings/fi-landing.json` and their layout in `src/templates/landing.html`. To add a business type, copy one entry in `pages`, change its `slug` and text, and rebuild. `demo` picks the demo shown (`holvi` or `gclass`), and `lp_pkg` the package the quote button preselects.

## View it
Double-click `site/index.html`. To see the animations when Windows has "Animation effects" turned off, add `?motion=1` to the end of the address.

## Publishing
The live site at https://jnwebdesign.com is served by **GitHub Pages**. Every merge to `main` publishes `site/` automatically (`.github/workflows/pages.yml`).

The Netlify project **jnwebdesign** (https://jnwebdesign.netlify.app) is an older copy and is not what jnwebdesign.com shows. `site/.netlify/state.json` only holds that project's id.

Domain: `jnwebdesign.com` is registered at Name.com. Email runs on Google (MX record), so only change the website records.

## Sitemap and robots.txt
The build writes `site/sitemap.xml` (all pages in English, Finnish and Swedish, with language links) and `site/robots.txt`. Add a page to `$pages` in `src/build.ps1` and it is included on the next build. After the first publish, submit `https://jnwebdesign.com/sitemap.xml` in Google Search Console.

## Visitor analytics
The site uses Cloudflare Web Analytics: free, no cookies and no personal data, so no cookie banner is needed. To turn it on:
1. Sign in at dash.cloudflare.com (a free account is enough), open **Web Analytics**, add the site `jnwebdesign.com` and choose the JavaScript snippet option. The domain does not need to move to Cloudflare.
2. Copy the token from the snippet (the value after `"token":`) into `src/config.json` as `cf_analytics_token`.
3. Rebuild the pages. While the token is empty, no analytics script is added.
