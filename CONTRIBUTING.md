# Contributing

Corrections from people who do this work are the most useful contribution. You don't need to write code: [open an issue](https://github.com/jdc724/public-health-skill-tree/issues/new/choose) and describe the change.

Never include client information or anything confidential. Everything here is public.

## Edit the content

All skills, resources and role paths are in [`assets/js/data.js`](assets/js/data.js). Each skill is one list:

```js
['cold-chain', 'Vaccine storage and handling', 1, 'Protecting every dose from delivery to arm.',
  ['Set up a unit…', 'Record and review…', 'Act on…', 'Pack vaccine…'],  // four "I can" statements
  'Run an unannounced power-failure drill on your vaccine unit.',         // practice task
  ['cold', 'vfc'],                                                         // resource ids
  []],                                                                     // skills it builds on
```

- **Keep skill ids the same.** Saved progress and links depend on them.
- **Keep the order of the four statements.** Ticks are saved by position.
- Levels are 1 (starter), 2 (working) and 3 (advanced).
- Write in plain language, starting each statement with a verb.
- Link to free training from public agencies, universities or professional associations.

## Build and test

You need [Node.js](https://nodejs.org/) 20 or later.

```sh
npm install
npx playwright install chromium   # once, for the browser tests
npm run build                     # refresh generated pages after editing data.js
npm run validate                  # content and internal links
npm test                          # features and accessibility
npm start                         # http://127.0.0.1:8080/
```

Don't edit files in `disciplines/` or `roles/`, `sitemap.xml`, `404.html`, or the marked blocks in `index.html`. The build overwrites them. Change `scripts/build.mjs` instead, and update the date in `site.json` when content changes.

## Accessibility

Changes must meet WCAG 2.1 AA. The tests catch common failures, but please also try your change with only a keyboard, at 200% zoom, and with a screen reader if you can.

## Licensing

By contributing, you agree that code is shared under the [MIT License](LICENSE) and skill content under [CC BY 4.0](LICENSE-CONTENT).
