// Loads assets/js/data.js (a plain browser script) so Node scripts can read it.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../assets/js/data.js', import.meta.url), 'utf8');
export const { RES, TREE, ROLES } = vm.runInNewContext(`${source}\n;({ RES, TREE, ROLES })`);

export const LEVELS = ['', 'Starter', 'Working', 'Advanced'];
export const GROUPS = { base: 'Foundations', area: 'Program area', cap: 'Capability' };
export const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const disciplines = TREE.map(([id, name, short, group, summary, skills]) => ({
  id,
  name,
  short,
  group,
  summary,
  slug: slug(name),
  skills: skills.map(([sid, sname, level, ssummary, can, practice, resources, buildsOn]) => ({
    id: sid,
    name: sname,
    level,
    summary: ssummary,
    can,
    practice,
    resources,
    buildsOn,
  })),
}));
export const skills = new Map(
  disciplines.flatMap((d) => d.skills.map((s) => [s.id, { ...s, discipline: d }])),
);

const ROLE_PAGES = {
  new: [
    'New public health employee',
    'a new public health employee',
    'The shared basics for anyone starting at a local health department, whatever the job.',
  ],
  nurse: [
    'Public health nurse',
    'a public health nurse',
    'Clinical, investigation and family health skills for nurses working in a local health department.',
  ],
  eh: [
    'Environmental health specialist',
    'an environmental health specialist',
    'Inspection, investigation and enforcement skills for sanitarians and environmental health staff.',
  ],
  epi: [
    'Epidemiologist',
    'an epidemiologist',
    'Surveillance, analysis and communication skills for epidemiologists at the local level.',
  ],
  dis: [
    'Disease intervention specialist',
    'a disease intervention specialist',
    'Interviewing, partner services and field skills for disease intervention specialists (DIS).',
  ],
  educator: [
    'Health educator',
    'a health educator',
    'Program, outreach and communication skills for health educators and health promotion staff.',
  ],
  chw: [
    'Community health worker',
    'a community health worker',
    'Outreach, navigation and support skills for community health workers and promotores de salud.',
  ],
  prep: [
    'Public health preparedness coordinator',
    'a preparedness coordinator',
    'Planning, exercise and response skills for public health emergency preparedness staff.',
  ],
  admin: [
    'Public health administration and finance',
    'administration and finance staff',
    'Budget, grants, people and systems skills for the staff who keep a health department running.',
  ],
  manager: [
    'Public health program manager',
    'a program manager',
    'Leadership, performance and funding skills for people who run public health programs.',
  ],
  director: [
    'Health officer and health department director',
    'a health officer or director',
    'Policy, strategy and leadership skills for health officers, directors and administrators.',
  ],
};
export const roles = Object.entries(ROLES).map(([id, [, list]]) => ({
  id,
  name: ROLE_PAGES[id][0],
  phrase: ROLE_PAGES[id][1],
  summary: ROLE_PAGES[id][2],
  slug: slug(ROLE_PAGES[id][0]),
  skills: list.split(' '),
}));
