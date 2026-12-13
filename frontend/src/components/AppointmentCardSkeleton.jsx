import { card } from './styles.js';

// Gentle pulse tells people data is on its way; reduced motion keeps it still.

// Matches AppointmentCard's layout so nothing jumps when data arrives.
function AppointmentCardSkeleton({ variant = 'card' }) {
  const bar = 'rounded-md bg-stone-200';
  const pulse = 'animate-pulse motion-reduce:animate-none';
  if (variant === 'row') {
    return (
      <div className={`flex items-center gap-4 px-5 py-4 ${pulse}`} aria-hidden="true">
        <div className="size-10 rounded-full bg-stone-200" />
        <div className="flex-1 space-y-2">
          <div className={`${bar} h-4 w-36`} />
          <div className={`${bar} h-3.5 w-20`} />
        </div>
        <div className={`${bar} hidden h-4 w-40 sm:block`} />
        <div className="h-5 w-20 rounded-full bg-stone-200" />
      </div>
    );
  }
  return (
    <div className={`${card} flex flex-col gap-4 p-5 ${pulse}`} aria-hidden="true">
      <div className="flex items-center justify-between">
        <div className={`${bar} h-4 w-20`} />
        <div className="h-5 w-20 rounded-full bg-stone-200" />
      </div>
      <div className="flex gap-4">
        <div className={`${bar} h-6 w-40`} />
        <div className={`${bar} h-6 w-20`} />
      </div>
    </div>
  );
}

export default AppointmentCardSkeleton;
