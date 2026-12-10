export const STUDIO_EMAIL = 'katadimension@gmail.com';

export const LINKS = {
  instagram: 'https://www.instagram.com/kata.dimension/',
  a1a: 'https://aba1.art',
  email: `mailto:${STUDIO_EMAIL}`,
};

/** The page is cut like a film: each section is a scene on the timeline. */
export const SCENES = [
  { id: 'top', title: 'Kata Dimension' },
  { id: 'reel', title: 'Showreel' },
  { id: 'studio', title: 'The studio' },
  { id: 'work', title: 'What we make' },
  { id: 'passes', title: 'Eight passes' },
  { id: 'refresh', title: 'Brand refresh' },
  { id: 'shot', title: 'Shot by Kata' },
  { id: 'characters', title: 'Characters' },
  { id: 'katanites', title: 'The Katanites' },
  { id: 'contact', title: 'Book a project' },
];

export const NAV = [
  { href: '#work', label: 'Work' },
  { href: '#passes', label: 'Passes' },
  { href: '#characters', label: 'Characters' },
  { href: '#katanites', label: 'Studio' },
];

export const STATEMENT = [
  'We are artists, filmmakers and engineers',
  'working out of Kigali, for brands anywhere.',
  'We design the mark. We shoot the film.',
  'We draw the character, then build the game',
  'and the world you walk through in VR.',
];

/** What we make. `fx` picks the treatment that shows the craft on each card. */
export const SERVICES = [
  {
    id: 'brand',
    title: 'Brand identity',
    line: 'Logos, identity systems and full brand refreshes.',
    tools: ['Illustrator', 'Figma', 'Affinity'],
    fx: 'halftone-logo',
  },
  {
    id: 'film',
    title: 'Film & cinematography',
    line: 'Brand films, commercials and documentary shoots for businesses.',
    tools: ['Cinema cameras', 'DaVinci Resolve'],
    fx: 'film',
  },
  {
    id: 'product',
    title: 'Product visualization',
    line: 'Photoreal 3D renders and ad spots, ready before the product is.',
    tools: ['Blender', 'Cinema 4D', 'Substance'],
    fx: 'extrude',
    img: '/work/ink-guitar.webp',
  },
  {
    id: 'motion',
    title: 'Motion graphics',
    line: 'Title sequences, promos and broadcast graphics.',
    tools: ['After Effects', 'Cinema 4D', 'DaVinci Resolve'],
    fx: 'dotmatrix',
  },
  {
    id: 'animation',
    title: '3D animation',
    line: 'Rigging, keyframing and motion tracking for cinematic sequences.',
    tools: ['Blender', 'Maya', 'ZBrush'],
    fx: 'tracking',
    img: '/work/char-drummer-sm.webp',
  },
  {
    id: 'illustration',
    title: '2D illustration',
    line: 'Hand-drawn ink, digital painting and comics.',
    tools: ['Procreate', 'Clip Studio'],
    fx: 'ink',
    img: '/work/ink-portrait.webp',
  },
  {
    id: 'vfx',
    title: 'VFX & CGI',
    line: 'Compositing, simulation and clean-up for film, music videos and ads.',
    tools: ['Blender', 'After Effects', 'DaVinci Resolve'],
    fx: 'xray-video',
  },
  {
    id: 'characters',
    title: 'Characters',
    line: 'Characters for games and animated film, from first sketch to rig.',
    tools: ['Procreate', 'ZBrush', 'Blender'],
    fx: 'cutout',
    img: '/work/cut-wolf-warden-sm.webp',
  },
  {
    id: 'games',
    title: 'Video games',
    line: 'Game worlds, the characters in them and the code that runs them.',
    tools: ['Three.js', 'Blender', 'Narrative design'],
    fx: 'ascii',
    img: '/work/cut-court-runner-sm.webp',
  },
  {
    id: 'vr',
    title: 'VR & immersive',
    line: 'Virtual reality and web experiences you can walk through.',
    tools: ['WebVR', 'Three.js', 'WebGL'],
    fx: 'stereo',
    img: '/work/char-staff-bearer-sm.webp',
  },
];

/** The render passes demo: one frame, eight ways of seeing it. */
export const PASSES = [
  { id: 'depth', name: 'Depth map', use: 'Reads distance from the lens. We use it to place fog, focus and 3D layers.' },
  { id: 'xray', name: 'X-ray', use: 'Shows the structure under the paint, for product cutaways and reveals.' },
  { id: 'threshold', name: 'Threshold', use: 'Cuts the frame to pure black and white to test a silhouette.' },
  { id: 'ascii', name: 'ASCII', use: 'Rebuilds the frame out of type, for titles and terminal graphics.' },
  { id: 'tracking', name: 'Tracking', use: 'Locks graphics and effects to things that move.' },
  { id: 'cctv', name: 'CCTV', use: 'A found-footage look for trailers, ads and music videos.' },
  { id: 'halftone', name: 'Halftone', use: 'Print dots for posters, packaging and merch.' },
  { id: 'dotmatrix', name: 'Dot matrix', use: 'Turns any shot into LED-wall and stadium-screen content.' },
];

const ig = (code) => `https://www.instagram.com/reel/${code}/`;

export const REFRESHES = [
  {
    id: 'letzod',
    from: 'Stride to Conquer',
    to: "Letz'od",
    line: "Stride, the street apparel line, became Letz'od: a new name, a new mark and a new set of type.",
    reel: ig('Dfo9XFBMLes'),
  },
  {
    id: 'coca',
    from: 'Call of Codes',
    to: 'Call of Codes',
    line: 'The school for creators who code. Same name, a redrawn mark and an identity built for screens.',
    reel: ig('DbJTraBM3nK'),
  },
];

export const REELS = [
  { id: 'cam-a', cam: 'Cam A', title: 'Filmmaking for brands', url: ig('DglJdIQMknh') },
  { id: 'cam-b', cam: 'Cam B', title: 'Product visualization in 3D', url: ig('DYEoHFfOM7l') },
  { id: 'cam-c', cam: 'Cam C', title: 'Cinematography', url: ig('DaoC-bPuRiZ') },
];

export const CHARACTERS = [
  { src: '/work/cut-staff-bearer.webp', alt: 'A cloaked figure in a skull collar holds a staff wrapped in violet energy.', caption: 'Staff bearer' },
  { src: '/work/cut-masked-elder.webp', alt: 'A masked elder sits cross-legged holding a glowing heart, red smoke behind him.', caption: 'Masked elder' },
  { src: '/work/cut-court-runner.webp', alt: 'A basketball player in a Rwanda-flag jacket drives with a burning ball.', caption: 'Court runner' },
  { src: '/work/cut-drummer.webp', alt: 'A masked drummer plays an ingoma drum, violet sound pouring from his hands.', caption: 'Drummer' },
  { src: '/work/cut-wolf-warden.webp', alt: 'A masked warrior with a staff stands beside a black-and-gold wolf.', caption: 'Wolf warden' },
];

export const TEAM = [
  { handle: '@aba101k', craft: 'Creative direction and technology', href: 'https://www.instagram.com/aba101k/' },
  { handle: '@ju_les_95', craft: 'Illustration and visual art', href: 'https://www.instagram.com/ju_les_95/' },
  { handle: '@jx_stana', craft: 'Design and animation', href: 'https://www.instagram.com/jx_stana/' },
  { handle: '@muhire_00', craft: 'Art direction and cinematics', href: 'https://www.instagram.com/muhire_00/' },
  { handle: '@i_migue_.l', craft: 'Cinematography and VFX', href: 'https://www.instagram.com/i_migue_.l/' },
];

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
