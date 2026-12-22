/**
 * Single centralized polite live region for announcing form validation errors
 * after field blur/change without creating duplicate live regions per field.
 * Follows Modern Web Guidance for accessible error announcements.
 */

let announcerEl = null;
let announceTimer = null;
let lastFieldId = null;

function ensureAnnouncer() {
  if (typeof document === 'undefined') return null;
  if (announcerEl && document.body.contains(announcerEl)) {
    return announcerEl;
  }

  announcerEl = document.createElement('div');
  announcerEl.setAttribute('aria-live', 'polite');
  announcerEl.setAttribute('aria-atomic', 'true');
  announcerEl.className = 'visually-hidden';
  document.body.appendChild(announcerEl);
  return announcerEl;
}

/**
 * Announces a field validation error politely after a short delay so it does
 * not interrupt the screen reader announcing the next focused element.
 */
export function announceFieldError(fieldId, label, message) {
  const el = ensureAnnouncer();
  if (!el || !message) return;

  if (announceTimer) {
    window.clearTimeout(announceTimer);
  }

  el.textContent = '';
  lastFieldId = fieldId;

  const prefix = label ? `${label}: ` : '';
  announceTimer = window.setTimeout(() => {
    if (announcerEl) {
      announcerEl.textContent = `${prefix}${message}`;
    }
  }, 450);
}

/**
 * Clears any pending or active error announcement when the field becomes valid.
 */
export function clearFieldAnnouncement(fieldId) {
  if (lastFieldId !== fieldId) return;
  if (announceTimer) {
    window.clearTimeout(announceTimer);
    announceTimer = null;
  }
  if (announcerEl) {
    announcerEl.textContent = '';
  }
}
