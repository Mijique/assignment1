// FB-01: "Submitted 30 Nov 2026, 2:02 pm", in the viewer's local time.
function SubmittedAt({ value }) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return null;
  const text = new Intl.DateTimeFormat('en-MY', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
  return <p className="text-sm text-stone-600 tabular-nums">Submitted {text}</p>;
}

export default SubmittedAt;
