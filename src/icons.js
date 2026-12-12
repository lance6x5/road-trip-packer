/**
 * Inline SVG icons: one 24px grid, 2px rounded stroke, currentColor.
 * Decorative by default (aria-hidden); give the parent control the accessible name.
 */
const P = {
  // interface
  back: '<path d="M15 5l-7 7 7 7"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  // categories
  Clothing: '<path d="M8 4l-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
  Toiletries: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  Electronics: '<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/>',
  'Car kit': '<path d="M3 16v-4l2-5h14l2 5v4H3z"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/><path d="M5 12h14"/>',
  Snacks: '<path d="M12 7c-2-2-7-1.5-7 4 0 4 3 9 7 8 4 1 7-4 7-8 0-5.5-5-6-7-4z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
  Documents: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8.5 17h7"/>',
  Meds: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M9 7V4h6v3M12 10v6M9 13h6"/>',
  Entertainment: '<path d="M6 9h12a3 3 0 0 1 3 3v2a3 3 0 0 1-5.4 1.8L14.5 14h-5l-1.1 1.8A3 3 0 0 1 3 14v-2a3 3 0 0 1 3-3z"/><path d="M7.5 11v3M6 12.5h3"/>',
  Other: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  // trip templates
  weekend: '<path d="M4 20L10 4M20 20L14 4M12 7v2M12 12v2M12 17v2"/>',
  week: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2M7 17h2M11 17h2"/>',
  beach: '<circle cx="17" cy="6" r="2.5"/><path d="M3 20c3-2 6-2 9 0s6 2 9 0"/><path d="M11 16L6 6M3 9c2-4 7-5 10-2L3 9z"/>',
  camping: '<path d="M3 20L12 5l9 15H3z"/><path d="M12 20l-3-5h6l-3 5M10 3l2 2 2-2"/>',
  winter: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 6l2.5-1.5M9.5 19.5L12 18l2.5 1.5"/>',
  themepark: '<circle cx="12" cy="10" r="6"/><path d="M12 4v12M6 10h12M7.8 5.8l8.4 8.4M16.2 5.8l-8.4 8.4M8 21l4-5 4 5"/>',
  family: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>'
};

export function icon(name, cls = '') {
  const body = P[name] || P.Other;
  return `<svg class="ico${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

/** Sticker colour for each packing category (keys into the --st-* tokens). */
export const CATEGORY_STICKER = {
  Clothing: 'teal',
  Toiletries: 'coral',
  Electronics: 'mustard',
  'Car kit': 'cobalt',
  Snacks: 'green',
  Documents: 'saddle',
  Meds: 'coral',
  Entertainment: 'teal',
  Other: 'mustard'
};

/** Sticker colour for each trip template. */
export const TEMPLATE_STICKER = {
  weekend: 'mustard',
  week: 'teal',
  beach: 'coral',
  camping: 'green',
  winter: 'cobalt',
  themepark: 'coral',
  family: 'saddle'
};
