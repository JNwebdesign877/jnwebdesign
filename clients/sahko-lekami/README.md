# Sähkö-Lekami Oy

Client site (Finnish, five pages). Build: `node src/build.mjs` writes the HTML files in `site/`.
`site/style.css` and `site/main.js` are edited directly.

- Photos are not in git. `python3 src/photos.py <originals> site/img` makes the web versions (needs Pillow).
- `src/config.json`: `formKey` empty = the form shows a preview notice and sends nothing. Set the form service key registered to the client's address to turn it on. `phone` adds a phone link. `noindex` must be false when the site goes live.
