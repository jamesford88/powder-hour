# Powder Hour website

A static site with no build step. Open `index.html` through any web server, or upload the folder to a static host.

## Before it goes live
1. Replace "Powder Hour" in `index.html` and `name` in `config.js` with the real business name.
2. In `config.js`, set email, phone, prices, minutes per person and travel area, then `draft: false`.
3. Set `formEndpoint` to a form service address, or enquiries will not send by themselves.
   If the service is not Formspree, add its host to `connect-src` in `_headers`.
4. Put client photos in `photos/` and list them in `config.js`. Get each client's permission first.
5. Read every line of the page. The working methods, deposit and trial wording are assumptions.

`_headers` sets security rules on Netlify and Cloudflare Pages. Other hosts need the same rules in their own settings.
Fonts are Yeseva One and Albert Sans, both under the SIL Open Font License.
