/**
 * Site content. The words, lists and images live in src/content/*.json, which the CMS at /admin edits.
 * This module reads them, fills gaps an editor may leave, and keeps the shapes the components expect.
 */
import site from '../content/site.json';
import sections from '../content/sections.json';
import services from '../content/services.json';
import passes from '../content/passes.json';
import refreshes from '../content/refreshes.json';
import characters from '../content/characters.json';
import people from '../content/people.json';

const text = (v, fallback = '') => (typeof v === 'string' && v.trim() ? v.trim() : fallback);
const list = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const slug = (s, i) => `${String(s || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${i}`;
const igProfile = (handle) => `https://www.instagram.com/${String(handle).replace(/^@/, '').trim()}/`;

export const STUDIO_EMAIL = text(site.email, 'katadimension@gmail.com');

export const LINKS = {
  instagram: text(site.instagram, 'https://www.instagram.com/kata.dimension/'),
  instagramHandle: text(site.instagramHandle, '@kata.dimension'),
  a1a: text(site.a1a, 'https://aba1.art'),
  email: `mailto:${STUDIO_EMAIL}`,
};

const section = (key, fallbackTitle, fallbackIntro = '') => ({
  title: text(sections[key]?.title, fallbackTitle),
  intro: text(sections[key]?.intro, fallbackIntro),
});

/** Section headings and intro lines. */
export const SECTIONS = {
  reel: section('reel', 'Showreel'),
  work: section('work', 'What we make'),
  passes: section('passes', 'Eight ways to see a frame'),
  refresh: section('refresh', 'Brand refresh'),
  characters: section('characters', 'Characters for games and film'),
  team: section('team', 'The Katanites'),
  hallOfFame: section('hallOfFame', 'Hall of Fame'),
  contact: {
    bookTitle: text(sections.contact?.bookTitle, 'Book a project'),
    bookIntro: text(sections.contact?.bookIntro),
    helloTitle: text(sections.contact?.helloTitle, 'Say hello'),
    helloIntro: text(sections.contact?.helloIntro),
  },
};

export const HERO = {
  lede: text(site.heroLede),
};

export const STATEMENT = list(site.statement).map((l) => text(l)).filter(Boolean);
export const STATEMENT_SIGN = text(site.statementSign);

/** The page is cut like a film: each section is a scene on the timeline. */
export const SCENES = [
  { id: 'top', title: 'Kata Dimension' },
  { id: 'reel', title: SECTIONS.reel.title },
  { id: 'studio', title: 'The studio' },
  { id: 'work', title: SECTIONS.work.title },
  { id: 'passes', title: 'Eight passes' },
  { id: 'refresh', title: SECTIONS.refresh.title },
  { id: 'characters', title: 'Characters' },
  { id: 'katanites', title: SECTIONS.team.title },
  { id: 'hall-of-fame', title: SECTIONS.hallOfFame.title },
  { id: 'contact', title: SECTIONS.contact.bookTitle },
];

export const NAV = [
  { href: '#work', label: 'Work' },
  { href: '#passes', label: 'Passes' },
  { href: '#characters', label: 'Characters' },
  { href: '#katanites', label: 'Studio' },
];

/** Card treatments a service can use. Keep in step with public/admin/config.js. */
export const FX = ['halftone-logo', 'film', 'extrude', 'dotmatrix', 'tracking', 'ink', 'xray-video', 'ascii', 'stereo', 'cutout', 'plain'];

/** What we make. `fx` picks the treatment that shows the craft on each card. */
export const SERVICES = list(services.items)
  .filter((s) => text(s.title))
  .map((s, i) => ({
    id: slug(s.title, i),
    title: text(s.title),
    line: text(s.line),
    tools: list(s.tools).map((t) => text(t)).filter(Boolean),
    fx: FX.includes(s.fx) ? s.fx : 'plain',
    img: text(s.image) || undefined,
  }));

/** The render passes demo: one frame, eight ways of seeing it. The order is fixed by the shader. */
const PASS_IDS = ['depth', 'xray', 'threshold', 'ascii', 'tracking', 'cctv', 'halftone', 'dotmatrix'];
const PASS_NAMES = ['Depth map', 'X-ray', 'Threshold', 'ASCII', 'Tracking', 'CCTV', 'Halftone', 'Dot matrix'];
export const PASSES = PASS_IDS.map((id, i) => ({
  id,
  name: text(passes.items?.[i]?.name, PASS_NAMES[i]),
  use: text(passes.items?.[i]?.use),
}));

/** Brand refreshes (old name out, new logo in) and the products that followed them, in page order. */
export const REFRESHES = list(refreshes.items)
  .map((r, i) => {
    if (r.type === 'product') {
      if (!text(r.name) || !text(r.image)) return null;
      return {
        type: 'product',
        id: slug(r.name, i),
        name: text(r.name),
        brand: text(r.brand),
        image: text(r.image),
        alt: text(r.alt, `${text(r.name)} artwork`),
        line: text(r.line),
        link: text(r.link) || undefined,
      };
    }
    if (!text(r.to)) return null;
    return {
      type: 'refresh',
      id: slug(r.to, i),
      from: text(r.from, text(r.to)),
      to: text(r.to),
      mark: text(r.mark) || undefined,
      wordmark: text(r.wordmark) || undefined,
      line: text(r.line),
      reel: text(r.reel) || undefined,
    };
  })
  .filter(Boolean);

/** Character cutouts, then line drawings. `kind` picks the treatment. */
export const CHARACTERS = list(characters.items)
  .filter((c) => text(c.image))
  .map((c) => ({
    src: text(c.image),
    alt: text(c.alt, text(c.caption)),
    caption: text(c.caption),
    kind: c.kind === 'drawing' ? 'ink' : 'char',
  }));

export const TEAM = list(people.team)
  .filter((t) => text(t.handle))
  .map((t) => ({ handle: text(t.handle), craft: text(t.craft), href: text(t.instagram) || igProfile(t.handle) }));

export const HALL_OF_FAME = list(people.hallOfFame)
  .filter((t) => text(t.handle))
  .map((t) => ({ handle: text(t.handle), role: text(t.role), href: text(t.instagram) || igProfile(t.handle) }));

/** Must match the lists in api/contact.js */
export const FORM_SERVICES = [
  'Brand identity',
  'Film & cinematography',
  'Product visualization',
  'Motion graphics',
  '3D animation',
  '2D illustration',
  'VFX & CGI',
  'Animated film',
  'Character design',
  'Video game',
  'VR & immersive',
];
export const BUDGETS = ['Under $1,000', '$1,000 – $5,000', '$5,000 – $15,000', 'Over $15,000', 'Not sure yet'];
export const TIMELINES = ['This month', 'In 1–3 months', 'In 3+ months', 'Flexible'];
