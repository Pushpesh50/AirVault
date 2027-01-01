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

// Slight delay keeps the live region from interrupting focus change announcements.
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
