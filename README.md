# Public Health Skill Tree

[![Checks](https://github.com/jdc724/public-health-skill-tree/actions/workflows/checks.yml/badge.svg)](https://github.com/jdc724/public-health-skill-tree/actions/workflows/checks.yml)
[![Code: MIT](https://img.shields.io/badge/code-MIT-0b5c4e)](LICENSE)
[![Content: CC BY 4.0](https://img.shields.io/badge/content-CC%20BY%204.0-0b5c4e)](LICENSE-CONTENT)

An interactive map of the skills local health department staff need, with free training for each one.

**[Open the skill tree](https://jdc724.github.io/public-health-skill-tree/)** · [Browse disciplines](https://jdc724.github.io/public-health-skill-tree/disciplines/) · [Browse roles](https://jdc724.github.io/public-health-skill-tree/roles/)

[![A radial wheel of 14 public health disciplines beside a list of communicable disease control skills. Some skills are filled in to show sample progress.](assets/img/screenshot-wheel.png)](https://jdc724.github.io/public-health-skill-tree/)

## What it does

- **Shows the whole field.** 73 skills in 14 disciplines, organized around the Foundational Public Health Services.
- **Makes each skill concrete.** Every skill has four "I can" statements, a practice task for work, and links to free training or references.
- **Fits the job.** 11 role paths highlight what matters for a nurse, epidemiologist, inspector, program manager and others.
- **Turns gaps into a plan.** Staff pick skills, set target dates, and export the plan as text or a spreadsheet.
- **Keeps progress private.** There are no accounts or analytics, and progress stays in the browser.

| A skill | A development plan |
| --- | --- |
| ![The overdose prevention skill page with four checkable statements, a practice task and training links](assets/img/screenshot-skill.png) | ![The plan page listing chosen skills with target dates and suggested next skills](assets/img/screenshot-plan.png) |

## Disciplines

| Discipline | Type | Skills |
| --- | --- | --- |
| [Public health foundations](https://jdc724.github.io/public-health-skill-tree/disciplines/public-health-foundations.html) | Foundations | 5 |
| [Communicable disease control](https://jdc724.github.io/public-health-skill-tree/disciplines/communicable-disease-control.html) | Program area | 6 |
| [Chronic disease and injury prevention](https://jdc724.github.io/public-health-skill-tree/disciplines/chronic-disease-and-injury-prevention.html) | Program area | 6 |
| [Environmental public health](https://jdc724.github.io/public-health-skill-tree/disciplines/environmental-public-health.html) | Program area | 6 |
| [Maternal, child and family health](https://jdc724.github.io/public-health-skill-tree/disciplines/maternal-child-and-family-health.html) | Program area | 5 |
| [Access and linkage to clinical care](https://jdc724.github.io/public-health-skill-tree/disciplines/access-and-linkage-to-clinical-care.html) | Program area | 5 |
| [Assessment and surveillance](https://jdc724.github.io/public-health-skill-tree/disciplines/assessment-and-surveillance.html) | Capability | 6 |
| [Community partnership development](https://jdc724.github.io/public-health-skill-tree/disciplines/community-partnership-development.html) | Capability | 4 |
| [Equity](https://jdc724.github.io/public-health-skill-tree/disciplines/equity.html) | Capability | 5 |
| [Organizational competencies](https://jdc724.github.io/public-health-skill-tree/disciplines/organizational-competencies.html) | Capability | 7 |
| [Policy development and support](https://jdc724.github.io/public-health-skill-tree/disciplines/policy-development-and-support.html) | Capability | 4 |
| [Accountability and performance](https://jdc724.github.io/public-health-skill-tree/disciplines/accountability-and-performance.html) | Capability | 4 |
| [Emergency preparedness and response](https://jdc724.github.io/public-health-skill-tree/disciplines/emergency-preparedness-and-response.html) | Capability | 5 |
| [Communications](https://jdc724.github.io/public-health-skill-tree/disciplines/communications.html) | Capability | 5 |

## Role paths

- [New public health employee](https://jdc724.github.io/public-health-skill-tree/roles/new-public-health-employee.html)
- [Public health nurse](https://jdc724.github.io/public-health-skill-tree/roles/public-health-nurse.html)
- [Environmental health specialist](https://jdc724.github.io/public-health-skill-tree/roles/environmental-health-specialist.html)
- [Epidemiologist](https://jdc724.github.io/public-health-skill-tree/roles/epidemiologist.html)
- [Disease intervention specialist](https://jdc724.github.io/public-health-skill-tree/roles/disease-intervention-specialist.html)
- [Health educator](https://jdc724.github.io/public-health-skill-tree/roles/health-educator.html)
- [Community health worker](https://jdc724.github.io/public-health-skill-tree/roles/community-health-worker.html)
- [Public health preparedness coordinator](https://jdc724.github.io/public-health-skill-tree/roles/public-health-preparedness-coordinator.html)
- [Public health administration and finance](https://jdc724.github.io/public-health-skill-tree/roles/public-health-administration-and-finance.html)
- [Public health program manager](https://jdc724.github.io/public-health-skill-tree/roles/public-health-program-manager.html)
- [Health officer and health department director](https://jdc724.github.io/public-health-skill-tree/roles/health-officer-and-health-department-director.html)

## Use it in your health department

**As it is:** share the [live site](https://jdc724.github.io/public-health-skill-tree/). There is nothing to install.

**With your own content:** fork this repository, then

1. edit the skills, training links and role paths in [`assets/js/data.js`](assets/js/data.js);
2. put your site address in [`site.json`](site.json), and replace or remove the `connect` message and Google verification code there;
3. run `npm install` and `npm run build`, then commit;
4. turn on GitHub Pages for the `main` branch, or copy the files to any web server.

Have program leads review the skills against your state's laws, licensing rules and local protocols first.

## Development

The site is plain HTML, CSS and JavaScript with no framework. A small Node script generates the discipline and role pages from the same data as the wheel.

```sh
npm install
npm start          # http://127.0.0.1:8080/
npm run build      # refresh generated pages after editing data.js
npm run validate   # content and internal links
npm test           # features and accessibility, in a real browser
npm run links      # training links
```

```text
index.html            The app
assets/js/data.js     All skills, resources and role paths
assets/js/app.js      Wheel, panels and plan
disciplines/, roles/  Generated pages
scripts/              Build, checks and tests
site.json             Site address and last-updated date
```

## Accessibility

The target is WCAG 2.1 AA. Everything on the wheel can also be done with ordinary form controls and a keyboard. Every change is tested with [axe-core](https://github.com/dequelabs/axe-core) at desktop and phone widths, in light and dark themes. Automated tests can't find every barrier, so please [report any you meet](https://github.com/jdc724/public-health-skill-tree/issues/new/choose).

## Privacy

Progress is saved in the browser's local storage. It isn't sent anywhere, doesn't follow you to another device, and is lost if browser data is cleared. The page loads its typeface from Google Fonts.

## Contributing

Corrections and suggestions are welcome, especially from people who do this work. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License and credits

Code is under the [MIT License](LICENSE). Skill content, meaning `assets/js/data.js` and the pages generated from it, is under [CC BY 4.0](LICENSE-CONTENT). To credit it: "Public Health Skill Tree by jdc724, CC BY 4.0", with a link to this repository.

The discipline structure follows the [Foundational Public Health Services](https://phaboard.org/infrastructure/the-foundational-public-health-services/), from the Public Health Accreditation Board. The wheel was inspired by [AI Skill Tree](https://aiskilltree.xyz/). Linked trainings belong to their publishers. The photo of John Corbin isn't covered by either license. This is an independent project, not affiliated with or endorsed by any of them, and it isn't an official curriculum.
