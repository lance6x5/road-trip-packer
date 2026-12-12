/** Home view: the luggage rack of saved trips, the new-trip form, and data tools. */
import { TRIP_TEMPLATES } from '../templates.js';
import { departLabel, tripProgress } from '../model.js';
import { esc } from '../util.js';
import { icon, TEMPLATE_STICKER } from '../icons.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** A thin leather strap whose stitched tongue fills with progress. */
export function strap(p, label, { size = 'sm', id = '' } = {}) {
  return `<div class="strap strap-${size}" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.pct}" aria-valuetext="${p.done} of ${p.total} packed"${id ? ` data-strap="${esc(id)}"` : ''} style="--p:${p.pct}">
    <span class="strap-fill"></span><span class="strap-buckle" aria-hidden="true"></span>
  </div>`;
}

/** Round travel sticker shown on lists where everything is packed. */
export function packedSticker(extraCls = '') {
  return `<span class="packed-sticker ${extraCls}" aria-hidden="true"><span>All</span><span>packed</span></span>`;
}

function tripCard(t) {
  const p = tripProgress(t);
  const people = t.sections.filter((s) => s.kind === 'traveler').length;
  const leaves = departLabel(t.departDate);
  const done = p.total > 0 && p.done === p.total;
  return `<li>
    <a class="case-card${done ? ' is-packed' : ''}" href="#/trip/${esc(t.id)}">
      <span class="case-handle" aria-hidden="true"></span>
      <span class="case-plate">
        <span class="case-name">${esc(t.name)}</span>
        <span class="case-meta">${plural(t.days, 'day')} · ${plural(people, 'traveler')}</span>
      </span>
      ${leaves ? `<span class="leave-sticker">${icon('calendar')}${esc(leaves)}</span>` : ''}
      <span class="case-progress">
        ${strap(p, `${t.name}: ${p.done} of ${p.total} packed`)}
        <span class="case-count">${done ? 'All packed' : `${p.done} of ${p.total} packed`}</span>
      </span>
      ${done ? packedSticker('on-card') : ''}
    </a>
  </li>`;
}

function welcome() {
  return `<section class="welcome" aria-labelledby="welcome-h">
    <svg class="welcome-art" viewBox="0 0 240 170" aria-hidden="true" focusable="false">
      <path class="wa-handle" d="M92 34v-12a10 10 0 0 1 10-10h36a10 10 0 0 1 10 10v12" />
      <rect class="wa-case" x="18" y="34" width="204" height="120" rx="18" />
      <rect class="wa-stitch" x="28" y="44" width="184" height="100" rx="12" />
      <rect class="wa-strap" x="62" y="34" width="22" height="120" />
      <rect class="wa-strap" x="156" y="34" width="22" height="120" />
      <rect class="wa-buckle" x="58" y="84" width="30" height="22" rx="4" />
      <rect class="wa-buckle" x="152" y="84" width="30" height="22" rx="4" />
      <g transform="rotate(-8 120 70)"><rect class="wa-st1" x="98" y="54" width="44" height="30" rx="6" /></g>
      <circle class="wa-st2" cx="122" cy="118" r="14" />
      <g transform="rotate(10 196 60)"><path class="wa-tag" d="M186 40h26v40h-26l-8-8V48z" /><circle class="wa-eye" cx="186" cy="50" r="3" /></g>
    </svg>
    <h1 id="welcome-h">Pack the whole car with one list</h1>
    <ol class="welcome-steps">
      <li><span class="step-n" aria-hidden="true">1</span> Pick the kind of trip. Trunkful fills in the usual things.</li>
      <li><span class="step-n" aria-hidden="true">2</span> Add each traveler. Babies, kids and adults get their own compartment.</li>
      <li><span class="step-n" aria-hidden="true">3</span> Tap a tag to mark it packed, or send the list to whoever else is packing.</li>
    </ol>
  </section>`;
}

function newTripForm(first) {
  return `<section class="panel new-trip" aria-labelledby="new-trip-h">
    <h2 id="new-trip-h">${first ? 'Start your first trip' : 'New trip'}</h2>
    <form data-form="new-trip" class="stack">
      <label>Trip name
        <input name="name" required maxlength="80" placeholder="e.g. Summer at the lake" autocomplete="off" data-fk="new-name" />
      </label>
      <div class="row wrap">
        <label class="days-in">Days
          <input name="days" type="number" min="1" max="60" value="3" inputmode="numeric" required />
        </label>
        <label class="grow"><span>Leaving on <span class="opt">(optional)</span></span>
          <input name="departDate" type="date" />
        </label>
      </div>
      <fieldset class="sticker-set">
        <legend>What kind of trip? <span class="opt">Pick one or more</span></legend>
        <div class="sticker-grid">
          ${TRIP_TEMPLATES.map(
            (t, idx) => `<label class="sticker-chip st-${TEMPLATE_STICKER[t.id] || 'teal'}"><input type="checkbox" name="tpl" value="${t.id}" ${idx === 0 ? 'checked' : ''} />${icon(t.id)}<span>${esc(t.label)}</span></label>`
          ).join('')}
        </div>
      </fieldset>
      <button class="btn primary big" type="submit">Pack this trip</button>
    </form>
  </section>`;
}

export function renderHome(trips) {
  const sorted = [...trips].sort((a, b) => b.updatedAt - a.updatedAt);
  const first = sorted.length === 0;
  const rack = first
    ? welcome()
    : `<section class="rack" aria-labelledby="rack-h">
        <h1 id="rack-h">Your trips</h1>
        <ul class="case-list">${sorted.map(tripCard).join('')}</ul>
      </section>`;

  return `<div class="home-grid${first ? ' is-first' : ''}">
    ${rack}
    ${newTripForm(first)}
  </div>

  <section class="panel data-panel" aria-labelledby="data-h">
    <h2 id="data-h">Your data</h2>
    <p class="muted">Trips are kept only in this browser. Save a backup file to keep them safe or move them to another device.</p>
    <div class="btn-row">
      <button class="btn" data-action="export-all" type="button"${first ? ' disabled' : ''}>${icon('download')}Back up all trips</button>
      <label class="btn file-btn">${icon('upload')}Restore from file
        <input type="file" accept="application/json,.json" data-action="import" class="visually-hidden-file" />
      </label>
      <button class="btn danger" data-action="reset-all" type="button"${first ? ' disabled' : ''}>${icon('trash')}Delete all trips</button>
    </div>
  </section>`;
}
