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

GitHub Actions verifies the production build on pull requests and publishes changes from `main` to `gh-pages`. The GitHub Pages source is the root of `gh-pages`.
