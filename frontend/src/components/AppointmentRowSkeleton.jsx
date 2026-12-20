// Matches the list rows so nothing jumps when data arrives.
// Gentle pulse tells people data is on its way; reduced motion keeps it still.
function AppointmentRowSkeleton() {
  const bar = 'rounded-md bg-stone-200';
  return (
    <div
      className="flex animate-pulse items-center gap-4 px-5 py-4 motion-reduce:animate-none"
      aria-hidden="true"
    >
      <div className={`${bar} size-10`} />
      <div className="flex-1 space-y-2">
        <div className={`${bar} h-4 w-36`} />
        <div className={`${bar} h-3.5 w-20`} />
      </div>
      <div className={`${bar} hidden h-4 w-40 sm:block`} />
      <div className="h-5 w-20 rounded-full bg-stone-200" />
    </div>
  );
}

export default AppointmentRowSkeleton;
