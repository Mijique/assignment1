import Icon from './Icon.jsx';

// Colour is never the only signal: every status also has an icon and its word.
const STATUS_STYLES = {
  Pending: { classes: 'bg-amber-50 text-amber-900 ring-amber-600/25', icon: 'clock' },
  Approved: { classes: 'bg-emerald-50 text-emerald-900 ring-emerald-600/25', icon: 'check' },
  Rejected: { classes: 'bg-rose-50 text-rose-900 ring-rose-600/25', icon: 'x' },
};

function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || {
    classes: 'bg-stone-100 text-stone-800 ring-stone-500/25',
    icon: 'alert',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full py-0.5 pr-2.5 pl-2 text-xs font-semibold ring-1 ring-inset ${style.classes}`}
    >
      <Icon name={style.icon} className="size-3.5" />
      {status}
    </span>
  );
}

export default StatusBadge;
