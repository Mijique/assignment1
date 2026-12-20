// Loading state for single-record pages.
function Spinner({ label = 'Loading' }) {
  return (
    <div role="status" className="flex justify-center py-16">
      <span className="size-8 animate-spin rounded-full border-4 border-stone-200 border-t-teal-700 motion-reduce:animate-pulse" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export default Spinner;
