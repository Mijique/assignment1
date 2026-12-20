// One label and value inside a <dl> (appointment details, profile).
function DetailRow({ label, children }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-6 gap-y-0.5 py-3">
      <dt className="text-stone-600">{label}</dt>
      <dd className="min-w-0 font-medium break-words text-stone-900 tabular-nums sm:text-right">{children}</dd>
    </div>
  );
}

export default DetailRow;
