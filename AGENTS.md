# Maintaining Alessio Fagioli's academic site

Start with the [site README](README.md) for local setup, tests, and publishing. The site is served from the domain root, with an empty Jekyll `baseurl`.

## Where to make changes

- Keep page content in `_pages/`, publication records in `_bibliography/`, and profile identifiers in `_data/socials.yml`.
- Update `Gemfile`, `Gemfile.lock`, and the plugin list in `_config.yml` together when changing a dependency.
- Keep site-specific layout, stylesheet, and JavaScript changes here. For an override of a theme-owned file, review the upstream diff with `bundle exec al-folio upgrade overrides diff <path>` and record it with `bundle exec al-folio upgrade overrides accept <path>`. Include `.al-folio-overrides.yml` with the change.
- Use [the al-folio architecture notes](docs/ARCHITECTURE.md) for theme-level features and gem ownership.

## Checks and publishing

Before submitting a change, run `bash bin/cibuild`, `npm run lint:prettier`, `npm run lint:style-contract`, and `npm run test:site`. Keep the front matter at the start of each page, with the opening delimiter on the first line.

The [deployment workflow](.github/workflows/deploy.yml) repeats the production build and browser checks. Publishing runs through GitHub Actions on `main`.
