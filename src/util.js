/** Small DOM/string helpers. */

/** Escape text for safe interpolation into HTML strings. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Trigger a JSON file download. */
export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Make a filesystem-friendly slug. */
export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'trip';

let toastTimer;
/**
 * Show a short status message (announced to screen readers via aria-live).
 * Pass `action` and `onAction` to offer one follow-up button, such as Undo;
 * the message then stays up longer so there is time to reach it.
 */
export function toast(msg, { action, onAction } = {}) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.replaceChildren();
  const text = document.createElement('span');
  text.className = 'toast-msg';
  text.textContent = msg;
  el.append(text);
  if (action && onAction) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-action';
    btn.textContent = action;
    btn.addEventListener('click', () => {
      el.classList.remove('show');
      onAction();
    }, { once: true });
    el.append(btn);
  }
  el.classList.add('show');
  const hide = () => el.classList.remove('show');
  const wait = action ? 7000 : 3200;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hide, wait);
  if (!el.dataset.hold) {
    // Hold the message while the pointer or keyboard focus is on it.
    el.dataset.hold = '1';
    const hold = () => clearTimeout(toastTimer);
    const resume = () => {
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
    };
    el.addEventListener('pointerenter', hold);
    el.addEventListener('focusin', hold);
    el.addEventListener('pointerleave', resume);
    el.addEventListener('focusout', resume);
  }
}

/** Copy text to the clipboard with a legacy fallback. Resolves true on success. */
export async function copyText(text, fallbackInput) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      if (fallbackInput) {
        fallbackInput.select();
        return document.execCommand('copy');
      }
    } catch {
      /* ignore */
    }
    return false;
  }
}
