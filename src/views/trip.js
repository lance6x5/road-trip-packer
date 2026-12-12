/** Trip view: the suitcase, one compartment per traveler, items as luggage tags. */
import { CATEGORIES, TRAVELER_TYPES, TRIP_TEMPLATES, typeLabel } from '../templates.js';
import { departLabel, describeScale, effectiveQty, groupByCategory, progress, tripProgress } from '../model.js';
import { esc } from '../util.js';
import { icon, CATEGORY_STICKER } from '../icons.js';
import { strap, packedSticker } from './home.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const catOptions = (selected) =>
  CATEGORIES.map((c) => `<option value="${esc(c)}" ${c === selected ? 'selected' : ''}>${esc(c)}</option>`).join('');

function editPanel(trip, section, item) {
  const sid = esc(section.id);
  const iid = esc(item.id);
  const scaled = Boolean(item.scale);
  const sameCat = section.items.filter((it) => it.category === item.category);
  const pos = sameCat.findIndex((it) => it.id === item.id);
  return `<li class="tag-edit-panel">
    <form data-form="edit-item" data-section="${sid}" data-item="${iid}" class="edit-form" aria-label="Edit ${esc(item.name)}">
      <label>Name <input name="name" value="${esc(item.name)}" required maxlength="120" autocomplete="off" data-fk="edit-name" /></label>
      <div class="row wrap">
        <label class="qty-in">How many <input name="qty" type="number" min="1" max="999" value="${item.qty}" inputmode="numeric" /></label>
        <label class="grow">Category <select name="category">${catOptions(item.category)}</select></label>
      </div>
      <fieldset class="scale-fields">
        <legend>Grow with trip length</legend>
        <label class="switch"><input type="checkbox" name="scaled" ${scaled ? 'checked' : ''} /><span class="switch-track" aria-hidden="true"></span> Work out how many from the number of days</label>
        <div class="row wrap">
          <label>Per day <input name="perDay" type="number" min="0.5" max="20" step="0.5" value="${scaled ? item.scale[0] : 1}" /></label>
          <label>Plus spare <input name="extra" type="number" min="0" max="50" value="${scaled ? item.scale[1] : 0}" /></label>
        </div>
      </fieldset>
      <div class="edit-actions">
        <div class="btn-row">
          <button class="btn primary" type="submit">Save</button>
          <button class="btn" type="button" data-action="cancel-edit">Cancel</button>
        </div>
        <div class="btn-row">
          <button type="button" class="btn quiet" data-action="move" data-dir="-1" data-section="${sid}" data-item="${iid}" data-fk="up-${iid}" ${pos <= 0 ? 'disabled' : ''}>${icon('up')}Move up</button>
          <button type="button" class="btn quiet" data-action="move" data-dir="1" data-section="${sid}" data-item="${iid}" data-fk="down-${iid}" ${pos >= sameCat.length - 1 ? 'disabled' : ''}>${icon('down')}Move down</button>
          <button type="button" class="btn danger" data-action="delete-item" data-section="${sid}" data-item="${iid}">${icon('trash')}Delete</button>
        </div>
      </div>
    </form>
  </li>`;
}

function itemTag(trip, section, item, editing) {
  if (editing) return editPanel(trip, section, item);
  const qty = effectiveQty(item, trip);
  const sid = esc(section.id);
  const iid = esc(item.id);
  const scaled = trip.autoScale && item.scale;
  return `<li class="tag${item.checked ? ' is-packed' : ''}" data-item-id="${iid}">
    <label class="tag-check">
      <span class="tag-eyelet">
        <input type="checkbox" data-action="toggle" data-section="${sid}" data-item="${iid}" data-fk="chk-${iid}" ${item.checked ? 'checked' : ''} />
        ${icon('check', 'tick')}
      </span>
      <span class="tag-text">
        <span class="item-name">${esc(item.name)}</span>
        ${qty > 1 || item.scale ? `<span class="qty"><span class="visually-hidden">quantity </span>×${qty}</span>` : ''}
        ${scaled ? `<span class="scale-note">${esc(describeScale(item.scale))}</span>` : ''}
      </span>
      <span class="stamp" aria-hidden="true">Packed</span>
    </label>
    <button type="button" class="icon-btn tag-edit no-print" data-action="edit" data-section="${sid}" data-item="${iid}" data-fk="edit-${iid}" aria-label="Edit ${esc(item.name)}">${icon('edit')}</button>
  </li>`;
}

function compartment(trip, section, editingId, collapsed) {
  const p = progress(section.items);
  const visible = trip.hidePacked ? section.items.filter((it) => !it.checked || it.id === editingId) : section.items;
  const groups = groupByCategory(visible);
  const sid = esc(section.id);
  const done = p.total > 0 && p.done === p.total;
  const isFamily = section.kind === 'family';
  const kind = isFamily ? 'Shared' : typeLabel(section.type);

  let body;
  if (groups.length) {
    body = groups
      .map(
        ([cat, items]) => `<div class="cat-group">
          <h3 class="cat-sticker st-${CATEGORY_STICKER[cat] || 'mustard'}">${icon(cat)}<span>${esc(cat)}</span></h3>
          <ul class="tags">${items.map((it) => itemTag(trip, section, it, it.id === editingId)).join('')}</ul>
        </div>`
      )
      .join('');
  } else if (section.items.length) {
    body = `<p class="compartment-empty">Everything in ${esc(section.name)}'s compartment is packed. <button type="button" class="link-btn" data-action="show-packed">Show packed tags</button></p>`;
  } else {
    body = `<p class="compartment-empty">Nothing in here yet. Add the first item below.</p>`;
  }

  return `<section class="compartment${done ? ' is-packed' : ''}${collapsed ? ' is-collapsed' : ''}" id="sec-${sid}" aria-labelledby="h-${sid}">
    <div class="compartment-head">
      <button type="button" class="collapse-btn no-print" data-action="collapse" data-section="${sid}" data-fk="col-${sid}" aria-expanded="${collapsed ? 'false' : 'true'}" aria-controls="body-${sid}">
        ${icon('chevron')}<span class="visually-hidden">${collapsed ? 'Open' : 'Close'} ${esc(section.name)}'s compartment</span>
      </button>
      <h2 id="h-${sid}" tabindex="-1">${esc(section.name)}</h2>
      <span class="kind-sticker">${esc(kind)}</span>
      <span class="compartment-count">${done ? 'All packed' : `${p.done} of ${p.total}`}</span>
      ${done ? packedSticker('on-compartment') : ''}
    </div>
    ${strap(p, `${section.name}: ${p.done} of ${p.total} packed`, { id: `sec-${section.id}` })}
    <div class="compartment-body" id="body-${sid}"${collapsed ? ' hidden' : ''}>
      ${body}
      <form data-form="add-item" data-section="${sid}" class="add-item no-print">
        <label class="grow">Add to ${esc(section.name)} <input name="name" required maxlength="120" placeholder="e.g. Sun hat" autocomplete="off" data-fk="add-${sid}" /></label>
        <label class="cat-in">Category <select name="category">${catOptions('Other')}</select></label>
        <label class="qty-in">How many <input name="qty" type="number" min="1" max="999" value="1" inputmode="numeric" /></label>
        <button class="btn primary" type="submit">${icon('plus')}Add</button>
      </form>
      ${isFamily ? '' : `<p class="compartment-foot no-print"><button type="button" class="link-btn danger" data-action="remove-section" data-section="${sid}">Remove ${esc(section.name)} from this trip</button></p>`}
    </div>
  </section>`;
}

/** Row of small tags, one per compartment, with progress. Jumps to that compartment. */
function compartmentTabs(trip) {
  return `<nav class="tabs no-print" aria-label="Jump to a compartment">
    <ul>${trip.sections
      .map((s) => {
        const p = progress(s.items);
        const done = p.total > 0 && p.done === p.total;
        return `<li><button type="button" class="tab-tag${done ? ' is-packed' : ''}" data-action="jump" data-section="${esc(s.id)}">
          <span class="tab-eyelet" aria-hidden="true"></span>
          <span class="tab-name">${esc(s.name)}</span>
          <span class="tab-count">${done ? icon('check') + '<span class="visually-hidden">all packed</span>' : `${p.done}/${p.total}`}</span>
        </button></li>`;
      })
      .join('')}</ul>
  </nav>`;
}

export function renderTrip(trip, { ephemeral = false, editingId = null, collapsed = new Set() } = {}) {
  const overall = tripProgress(trip);
  const unused = TRIP_TEMPLATES.filter((t) => !trip.templates.includes(t.id));
  const applied = trip.templates.map((id) => TRIP_TEMPLATES.find((t) => t.id === id)?.label).filter(Boolean);
  const done = overall.total > 0 && overall.done === overall.total;
  const leaves = departLabel(trip.departDate);
  const left = overall.total - overall.done;
  const travelers = trip.sections.filter((s) => s.kind === 'traveler').length;

  return `
  ${ephemeral ? `<div class="banner no-print" role="region" aria-label="Shared list">
      <p><strong>Someone shared this list with you.</strong> Changes stay in this tab until you save it.</p>
      <button class="btn primary" type="button" data-action="save-shared">Save to my trips</button>
    </div>` : `<p class="no-print back-row"><a class="back-link" href="#/">${icon('back')}All trips</a></p>`}

  <section class="suitcase${done ? ' is-packed' : ''}" aria-labelledby="trip-h">
    <span class="suitcase-handle" aria-hidden="true"></span>
    <div class="suitcase-inner">
      <h1 id="trip-h" class="print-only">${esc(trip.name)}</h1>
      <label class="name-plate no-print"><span class="visually-hidden">Trip name</span>
        <input class="title-input" name="trip-name" value="${esc(trip.name)}" maxlength="80" autocomplete="off" data-action="rename" data-fk="trip-name" />
        ${icon('edit', 'plate-pencil')}
      </label>
      <p class="suitcase-meta">${plural(trip.days, 'day')}${applied.length ? ` · ${esc(applied.join(' + '))}` : ''}${leaves ? ` <span class="leave-sticker">${icon('calendar')}${esc(leaves)}</span>` : ''}</p>
      <div class="suitcase-progress">
        ${strap(overall, `Whole trip: ${overall.done} of ${overall.total} packed`, { size: 'lg', id: 'trip' })}
        <p class="suitcase-status" aria-live="polite">${done ? 'Everything is packed. Close the lid and hit the road.' : overall.total ? `<strong>${overall.done} of ${overall.total}</strong> packed · ${left} to go` : 'Nothing to pack yet. Add a traveler or an item below.'}</p>
      </div>
      ${done ? packedSticker('on-case') : ''}
    </div>
  </section>

  ${trip.sections.length > 1 ? compartmentTabs(trip) : ''}

  <section class="panel settings no-print" aria-labelledby="settings-h">
    <h2 id="settings-h" class="visually-hidden">Trip settings</h2>
    <div class="settings-grid">
      <div class="field">
        <span class="field-label" id="days-label">Days</span>
        <div class="stepper" role="group" aria-labelledby="days-label">
          <button type="button" class="icon-btn" data-action="days-step" data-dir="-1" data-fk="days-dec" aria-label="One day fewer" ${trip.days <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
          <input type="number" min="1" max="60" value="${trip.days}" data-action="days" inputmode="numeric" data-fk="days" aria-labelledby="days-label" />
          <button type="button" class="icon-btn" data-action="days-step" data-dir="1" data-fk="days-inc" aria-label="One more day" ${trip.days >= 60 ? 'disabled' : ''}>${icon('plus')}</button>
        </div>
      </div>
      <label class="field">Leaving on
        <input type="date" value="${esc(trip.departDate || '')}" data-action="depart" data-fk="depart" />
      </label>
      <div class="switches">
        <label class="switch"><input type="checkbox" data-action="auto-scale" data-fk="auto" ${trip.autoScale ? 'checked' : ''} /><span class="switch-track" aria-hidden="true"></span> Grow amounts with trip length</label>
        <label class="switch"><input type="checkbox" data-action="hide-packed" data-fk="hide" ${trip.hidePacked ? 'checked' : ''} /><span class="switch-track" aria-hidden="true"></span> Hide packed tags</label>
      </div>
    </div>
    <div class="btn-row actions">
      <button class="btn primary" type="button" data-action="share">${icon('link')}Copy share link</button>
      <button class="btn" type="button" data-action="print">${icon('print')}Print</button>
      ${ephemeral ? '' : `<button class="btn" type="button" data-action="copy-trip">${icon('copy')}Pack it again</button>`}
      <details class="more">
        <summary class="btn">${icon('more')}More</summary>
        <div class="more-menu">
          <button class="btn quiet" type="button" data-action="export-trip">${icon('download')}Save as file (JSON)</button>
          <button class="btn quiet" type="button" data-action="uncheck-all"${overall.done ? '' : ' disabled'}>${icon('undo')}Unpack everything</button>
          ${ephemeral ? '' : `<button class="btn quiet danger" type="button" data-action="delete-trip">${icon('trash')}Delete trip</button>`}
        </div>
      </details>
    </div>
  </section>

  <section class="panel travelers no-print" aria-labelledby="people-h">
    <h2 id="people-h">${travelers ? 'Who else is coming?' : 'Who is coming?'}</h2>
    ${travelers ? '' : '<p class="muted">Each traveler gets their own compartment with things for their age. The shared Family / Car compartment holds everything else.</p>'}
    <form data-form="add-traveler" class="row wrap">
      <label class="grow">Name <input name="name" required maxlength="40" placeholder="e.g. Maya" autocomplete="off" data-fk="trav-name" /></label>
      <label>Age group <select name="type">${TRAVELER_TYPES.map((t) => `<option value="${t.id}">${t.label}</option>`).join('')}</select></label>
      <button class="btn primary" type="submit">${icon('person')}Add traveler</button>
    </form>
    ${unused.length ? `<form data-form="add-template" class="row wrap">
      <label class="grow">Add another kind of trip <select name="tpl">${unused.map((t) => `<option value="${t.id}">${esc(t.label)}</option>`).join('')}</select></label>
      <button class="btn" type="submit">${icon('plus')}Add its items</button>
    </form>` : '<p class="muted">Every kind of trip is already in this list.</p>'}
  </section>

  ${trip.sections.map((s) => compartment(trip, s, editingId, collapsed.has(s.id))).join('')}`;
}
