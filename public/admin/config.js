/*
 * Content editor for kata.aba1.art (Decap CMS).
 * Every save is a commit to the main branch of aba101k/kata-dimension; Vercel then rebuilds the site (about a minute).
 * Editors sign in with GitHub and need write access to the repository.
 * On localhost it edits your local files instead: run `npx decap-server` next to `npm run dev`.
 */
(function () {
  var local = ['localhost', '127.0.0.1'].indexOf(location.hostname) !== -1;

  var required = { required: true };
  var optional = { required: false };
  var str = function (name, label, extra) {
    return Object.assign({ name: name, label: label, widget: 'string' }, required, extra || {});
  };
  var txt = function (name, label, extra) {
    return Object.assign({ name: name, label: label, widget: 'text' }, required, extra || {});
  };
  var instagramUrl = {
    pattern: ['^https://(www\\.)?instagram\\.com/.+', 'Paste a full Instagram link, starting with https://www.instagram.com/'],
  };
  var handle = { pattern: ['^@[A-Za-z0-9._]+$', 'Write the handle with @, like @kata.dimension'] };
  var section = function (name, label, withIntro) {
    var fields = [str('title', 'Heading')];
    if (withIntro) fields.push(txt('intro', 'Intro line', optional));
    return { name: name, label: label, widget: 'object', collapsed: false, fields: fields };
  };
  var json = function (name, label, file, fields, description) {
    return { name: name, label: label, file: file, format: 'json', description: description, fields: fields };
  };

  var FX = [
    { label: 'Logo in halftone dots', value: 'halftone-logo' },
    { label: 'Showreel clip, letterboxed', value: 'film' },
    { label: 'Image stacked into 3D (uses the image)', value: 'extrude' },
    { label: 'LED sign', value: 'dotmatrix' },
    { label: 'Image with tracking markers (uses the image)', value: 'tracking' },
    { label: 'Ink drawing on black (uses the image)', value: 'ink' },
    { label: 'Showreel clip in x-ray', value: 'xray-video' },
    { label: 'Image in ASCII type (uses the image)', value: 'ascii' },
    { label: 'VR two-eye view (uses the image)', value: 'stereo' },
    { label: 'Character cutout (uses the image)', value: 'cutout' },
    { label: 'Plain image (uses the image)', value: 'plain' },
  ];

  CMS.init({
    config: {
      load_config_file: false,
      backend: {
        name: 'github',
        repo: 'aba101k/kata-dimension',
        branch: 'main',
        base_url: location.origin,
        auth_endpoint: 'api/auth',
        auth_scope: 'public_repo',
        commit_messages: {
          update: 'Content: update {{collection}} "{{slug}}"',
          uploadMedia: 'Content: upload "{{path}}"',
          deleteMedia: 'Content: delete "{{path}}"',
        },
      },
      local_backend: local,
      site_url: 'https://kata.aba1.art',
      display_url: 'https://kata.aba1.art',
      logo_url: '/brand/kata-logo-sm.png',
      media_folder: 'public/uploads',
      public_folder: '/uploads',
      collections: [
        {
          name: 'studio',
          label: 'Studio and headings',
          editor: { preview: false },
          files: [
            json(
              'site',
              'Studio details and statement',
              'src/content/site.json',
              [
                str('email', 'Studio email shown on the site', {
                  pattern: ['^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$', 'Enter an email address, like katadimension@gmail.com'],
                  hint: 'Where form emails are copied is set separately in Vercel (CONTACT_CC).',
                }),
                str('instagram', 'Instagram link', instagramUrl),
                str('instagramHandle', 'Instagram handle', handle),
                str('a1a', 'A1A link'),
                txt('heroLede', 'Opening line under the big title'),
                {
                  name: 'statement',
                  label: 'Studio statement',
                  widget: 'list',
                  hint: 'One line per row. Each line lights up in turn as visitors scroll.',
                  field: { name: 'line', label: 'Line', widget: 'string' },
                },
                str('statementSign', 'Sign-off under the statement', optional),
              ],
              'The words in the opening scenes, plus the studio contact details shown in the contact section and footer.'
            ),
            json(
              'sections',
              'Section headings',
              'src/content/sections.json',
              [
                section('reel', 'Showreel', false),
                section('work', 'What we make', true),
                section('passes', 'Eight passes', true),
                section('refresh', 'Brand refresh', true),
                section('characters', 'Characters', true),
                section('team', 'Team', true),
                section('hallOfFame', 'Hall of Fame', true),
                {
                  name: 'contact',
                  label: 'Contact',
                  widget: 'object',
                  collapsed: false,
                  fields: [
                    str('bookTitle', 'Heading when booking a project'),
                    txt('bookIntro', 'Intro when booking a project'),
                    str('helloTitle', 'Heading when saying hello'),
                    txt('helloIntro', 'Intro when saying hello'),
                  ],
                },
              ],
              'The heading and intro line of each section, top to bottom.'
            ),
          ],
        },
        {
          name: 'work',
          label: 'Work',
          editor: { preview: false },
          files: [
            json(
              'services',
              'What we make',
              'src/content/services.json',
              [
                {
                  name: 'items',
                  label: 'Services',
                  label_singular: 'service',
                  widget: 'list',
                  summary: '{{fields.title}}',
                  fields: [
                    str('title', 'Name'),
                    txt('line', 'One-line description'),
                    {
                      name: 'tools',
                      label: 'Tools',
                      widget: 'list',
                      required: false,
                      hint: 'Software or gear, one per row.',
                      field: { name: 'tool', label: 'Tool', widget: 'string' },
                    },
                    { name: 'fx', label: 'Card look', widget: 'select', options: FX, default: 'plain' },
                    {
                      name: 'image',
                      label: 'Image',
                      widget: 'image',
                      required: false,
                      hint: 'Only used by the card looks marked "uses the image".',
                    },
                  ],
                },
              ],
              'The cards that slide sideways. Drag to reorder.'
            ),
            json(
              'characters',
              'Characters',
              'src/content/characters.json',
              [
                {
                  name: 'items',
                  label: 'Characters',
                  label_singular: 'character',
                  widget: 'list',
                  summary: '{{fields.caption}} ({{fields.kind}})',
                  fields: [
                    {
                      name: 'kind',
                      label: 'Kind',
                      widget: 'select',
                      default: 'character',
                      options: [
                        { label: 'Character cutout', value: 'character' },
                        { label: 'Line drawing', value: 'drawing' },
                      ],
                    },
                    {
                      name: 'image',
                      label: 'Image',
                      widget: 'image',
                      hint: 'A PNG or WebP with a transparent background, about 1080 px tall. Line drawings work best as white lines.',
                    },
                    str('caption', 'Name under the image'),
                    txt('alt', 'Description for screen readers', {
                      hint: 'One sentence describing what the character looks like.',
                    }),
                  ],
                },
              ],
              'The pieces that fly past in 3D, in this order. Put line drawings at the end.'
            ),
            json(
              'refreshes',
              'Brand refreshes',
              'src/content/refreshes.json',
              [
                {
                  name: 'items',
                  label: 'Refreshes and products',
                  label_singular: 'item',
                  widget: 'list',
                  types: [
                    {
                      name: 'refresh',
                      label: 'Brand refresh',
                      widget: 'object',
                      summary: '{{fields.from}} → {{fields.to}}',
                      fields: [
                        str('from', 'Old name', { hint: 'Shown crossed out.' }),
                        str('to', 'New name', { hint: 'Same as the old name if only the look changed.' }),
                        {
                          name: 'mark',
                          label: 'New logo mark',
                          widget: 'image',
                          required: false,
                          hint: 'The symbol, on a transparent background. Shown at the height of the old name.',
                        },
                        {
                          name: 'wordmark',
                          label: 'New wordmark',
                          widget: 'image',
                          required: false,
                          hint: 'The name drawn as a logo, on a transparent background. Without a mark or wordmark, the new name is written out.',
                        },
                        txt('line', 'What changed'),
                        str('reel', 'Instagram link to the refresh', Object.assign({}, optional, instagramUrl)),
                      ],
                    },
                    {
                      name: 'product',
                      label: 'Product',
                      widget: 'object',
                      summary: '{{fields.name}} for {{fields.brand}}',
                      fields: [
                        str('name', 'Product name'),
                        str('brand', 'Made for', { required: false, hint: 'The brand, like Letz\'od.' }),
                        { name: 'image', label: 'Artwork', widget: 'image', hint: 'A PNG or WebP, ideally on a transparent or dark background.' },
                        txt('alt', 'Description for screen readers', { hint: 'One sentence describing the artwork.' }),
                        txt('line', 'One line about it'),
                        str('link', 'Link', { required: false, hint: 'Optional: where to see or buy it.' }),
                      ],
                    },
                  ],
                },
              ],
              'Old name out, new logo in, then the products that followed. Shown in this order; drag to reorder.'
            ),
            json(
              'passes',
              'Eight passes',
              'src/content/passes.json',
              [
                {
                  name: 'items',
                  label: 'Passes',
                  label_singular: 'pass',
                  widget: 'list',
                  allow_add: false,
                  allow_remove: false,
                  allow_reorder: false,
                  summary: '{{fields.name}}',
                  fields: [str('name', 'Name'), txt('use', 'What it is for')],
                },
              ],
              'Names and descriptions of the eight effects. The effects and their order are fixed.'
            ),
          ],
        },
        {
          name: 'people',
          label: 'People',
          editor: { preview: false },
          files: [
            json(
              'people',
              'Team and Hall of Fame',
              'src/content/people.json',
              [
                {
                  name: 'team',
                  label: 'The Katanites',
                  label_singular: 'member',
                  widget: 'list',
                  summary: '{{fields.handle}}: {{fields.craft}}',
                  fields: [
                    str('handle', 'Instagram handle', handle),
                    str('craft', 'What they do'),
                    str('instagram', 'Instagram link', Object.assign({}, optional, instagramUrl, {
                      hint: 'Leave empty to link the handle automatically.',
                    })),
                  ],
                },
                {
                  name: 'hallOfFame',
                  label: 'Hall of Fame',
                  label_singular: 'person',
                  widget: 'list',
                  summary: '{{fields.handle}}: {{fields.role}}',
                  fields: [
                    str('handle', 'Instagram handle', handle),
                    str('role', 'Role'),
                    str('instagram', 'Instagram link', Object.assign({}, optional, instagramUrl, {
                      hint: 'Leave empty to link the handle automatically.',
                    })),
                  ],
                },
              ],
              'The team list and the Hall of Fame credits below it.'
            ),
          ],
        },
      ],
    },
  });
})();
