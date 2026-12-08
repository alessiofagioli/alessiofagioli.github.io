# Alessio Fagioli

Source for [Alessio Fagioli's academic website](https://alessiofagioli.github.io), built with Jekyll and al-folio.

## Edit the site

- The About, Research, Publications, Teaching and Academic service pages live in `_pages/`.
- Publications and profile links are maintained in `_bibliography/papers.bib` and `_data/socials.yml`.
- The unpublished CV page is in `_pages/cv.md`. When the CV is ready, update it, remove it from `exclude` in `_config.yml`, remove `sitemap: false` and set `nav: true`.

## Preview and publish

Use Ruby 3.3, Node.js and ImageMagick. With the Bundler version specified in `Gemfile.lock` installed, run:

```sh
bundle install
bundle exec jekyll serve --strict_front_matter
```

To run the same production checks as GitHub Actions, use:

```sh
npm ci
npx playwright install chromium
bash bin/cibuild
npm run test:site
```

The browser tests serve the generated `_site` directory and cover desktop, phone, and tablet layouts. Set `SITE_TEST_URL` to check an already running preview or the published site.

GitHub Actions runs the production build and browser tests on pull requests and publishes changes from `main` to `gh-pages`. The GitHub Pages source is the root of `gh-pages`.
