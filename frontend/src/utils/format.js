// Display formats shared by every page. Preferred dates are built from the string's parts,
// because new Date('YYYY-MM-DD') is read as UTC and could show the wrong day.
const toLocalDate = (isoDate) => {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const longDate = new Intl.DateTimeFormat('en-MY', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const shortDate = new Intl.DateTimeFormat('en-MY', { weekday: 'short', day: 'numeric', month: 'short' });
const clock = new Intl.DateTimeFormat('en-MY', { hour: 'numeric', minute: '2-digit' });
const stamp = new Intl.DateTimeFormat('en-MY', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

// 'YYYY-MM-DD' → 'Sat, 5 Dec 2026'. '' for an empty value.
export const formatDate = (isoDate) => (isoDate ? longDate.format(toLocalDate(isoDate)) : '');

// 'YYYY-MM-DD' → 'Sat, 5 Dec', for tight spaces.
export const formatShortDate = (isoDate) => (isoDate ? shortDate.format(toLocalDate(isoDate)) : '');

// 'HH:MM' → '2:30 pm'. '' for an empty value.
export const formatTime = (time) => {
  if (!time) return '';
  const [hours, minutes] = time.split(':').map(Number);
  return clock.format(new Date(2000, 0, 1, hours, minutes));
};

// ISO timestamp → '30 Nov 2026, 2:02 pm' in the viewer's local time. '' for null.
export const formatDateTime = (iso) => (iso ? stamp.format(new Date(iso)) : '');

// Today's date in the browser's local time as 'YYYY-MM-DD'.
// Not toISOString(), which is UTC and gives yesterday's date in Malaysia before 08:00.
export const todayLocalIso = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};
