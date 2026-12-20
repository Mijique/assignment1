import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motionState } from './styles.js';
import { formatTime } from '../utils/format.js';

// Scroll wheel of time slots, in the style of a system time picker.
// SLOTS is a placeholder for the counselling centre's hours — confirm with the client.
export const SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
];

// Geometry: each row is 44px (h-11, also the minimum touch target); 3 rows are visible
// (h-[132px]), so 44px of padding (py-11) lets the first and last slot reach the centre.
const ITEM_HEIGHT = 44;
const SETTLE_MS = 120; // wait this long after the last scroll event before choosing

// True when the slot is today and its time has already passed.
export const isSlotPast = (dateKey, slot, todayKey) => {
  if (!dateKey || dateKey !== todayKey) return false;
  const [hours, minutes] = slot.split(':').map(Number);
  const now = new Date();
  return hours * 60 + minutes <= now.getHours() * 60 + now.getMinutes();
};

// Rows fade and shrink with distance from the centre, like a real wheel.
const DISTANCE_CLASSES = [
  'opacity-100 scale-100',
  'opacity-60 scale-95',
  'opacity-30 scale-90',
  'opacity-15 scale-90',
];

// onCommit runs when the person settles on a time (scroll stops, tap, Enter); arrow keys only move.
// keepDate/keepTime: an edited appointment's existing time stays in the list even if it is not a
// normal slot, and stays selectable on its own date even if it has passed.
function TimeWheel({ name, value, keepTime, keepDate, dateKey, todayKey, onChange, onCommit, onBlur, invalid, inputRef, labelledBy, describedBy }) {
  const scrollerRef = useRef(null);
  const settleTimer = useRef(null);
  const programmatic = useRef(false);
  const slots = useMemo(
    () => (keepTime && !SLOTS.includes(keepTime) ? [...SLOTS, keepTime].sort() : SLOTS),
    [keepTime]
  );
  const isOpen = useCallback(
    (index) =>
      (dateKey === keepDate && slots[index] === keepTime) || !isSlotPast(dateKey, slots[index], todayKey),
    [dateKey, keepDate, keepTime, slots, todayKey]
  );

  const nearestOpen = useCallback(
    (index, step = 1) => {
      for (let i = index; i >= 0 && i < slots.length; i += step) if (isOpen(i)) return i;
      for (let i = index; i >= 0 && i < slots.length; i -= step) if (isOpen(i)) return i;
      return -1;
    },
    [isOpen, slots]
  );

  const scrollToIndex = (index, smooth) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const top = index * ITEM_HEIGHT;
    // Scrolling to where we already are fires no scroll event, so don't flag it.
    if (Math.abs(scroller.scrollTop - top) < 1) return;
    programmatic.current = true;
    scroller.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
  };

  // Start centred on the chosen time, or the first open slot, without choosing it.
  // The form re-mounts this wheel (key = date) whenever the date changes.
  const [active, setActive] = useState(() => (value ? Math.max(slots.indexOf(value), 0) : Math.max(nearestOpen(0), 0)));
  const initialIndex = useRef(active);

  const attachScroller = useCallback(
    (node) => {
      scrollerRef.current = node;
      if (inputRef) inputRef.current = node;
      if (node && initialIndex.current > 0) {
        programmatic.current = true;
        node.scrollTop = initialIndex.current * ITEM_HEIGHT;
      }
    },
    [inputRef]
  );

  const choose = (index) => {
    if (index < 0 || !isOpen(index)) return;
    setActive(index);
    if (slots[index] !== value) onChange({ target: { name, value: slots[index] } });
  };

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  // A mouse-wheel notch scrolls ~100px, which skips rows. Turn each notch into one row.
  // Trackpads and touch send small deltas and keep native, momentum scrolling.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    const handleWheel = (event) => {
      const isNotch = event.deltaMode !== 0 || Math.abs(event.deltaY) >= 50;
      if (!isNotch) return;
      event.preventDefault();
      const row = Math.round(scroller.scrollTop / ITEM_HEIGHT) + Math.sign(event.deltaY);
      const top = Math.min(Math.max(row, 0), slots.length - 1) * ITEM_HEIGHT;
      scroller.scrollTo({ top, behavior: 'smooth' });
    };
    scroller.addEventListener('wheel', handleWheel, { passive: false });
    return () => scroller.removeEventListener('wheel', handleWheel);
  }, [slots]);

  const handleScroll = () => {
    const scroller = scrollerRef.current;
    const index = Math.min(Math.max(Math.round(scroller.scrollTop / ITEM_HEIGHT), 0), slots.length - 1);
    if (index !== active) setActive(index);

    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      if (programmatic.current) {
        programmatic.current = false;
        return;
      }
      // The person stopped scrolling: choose the centred slot, or the nearest open one.
      const open = nearestOpen(index);
      if (open !== index) scrollToIndex(open, true);
      choose(open);
      onCommit?.();
    }, SETTLE_MS);
  };

  const handleKeyDown = (event) => {
    const moves = { ArrowDown: 1, ArrowUp: -1, PageDown: 3, PageUp: -3 };
    let target = -1;
    if (event.key in moves) target = nearestOpen(Math.min(Math.max(active + moves[event.key], 0), slots.length - 1), Math.sign(moves[event.key]));
    if (event.key === 'Home') target = nearestOpen(0, 1);
    if (event.key === 'End') target = nearestOpen(slots.length - 1, -1);
    const commits = event.key === 'Enter' || event.key === ' ';
    if (commits) target = nearestOpen(active);
    if (target < 0) return;
    event.preventDefault();
    scrollToIndex(target, true);
    choose(target);
    if (commits) onCommit?.();
  };

  return (
    <div
      className="relative isolate w-[156px]"
    >
      {/* Selection band behind the centre row */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-1 top-11 -z-10 h-11 rounded-lg ${motionState} ${value ? 'bg-teal-100' : 'bg-stone-100'}`}
      />
      <div
        ref={attachScroller}
        role="listbox"
        tabIndex={0}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        aria-activedescendant={`${name}-option-${active}`}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        onBlur={() => onBlur({ target: { name } })}
        className="h-[132px] snap-y snap-mandatory overflow-y-auto py-11 overscroll-contain rounded-xl [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)] [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 [&::-webkit-scrollbar]:hidden"
      >
        {slots.map((slot, index) => {
          const open = isOpen(index);
          const distance = Math.min(Math.abs(index - active), DISTANCE_CLASSES.length - 1);
          const selected = slot === value;
          return (
            <div
              key={slot}
              id={`${name}-option-${index}`}
              role="option"
              aria-selected={selected}
              aria-disabled={!open || undefined}
              onClick={() => {
                if (!open) return;
                scrollToIndex(index, true);
                choose(index);
                onCommit?.();
              }}
              className={`flex h-11 snap-center items-center justify-center text-base tabular-nums select-none motion-reduce:scale-100 ${motionState} ${DISTANCE_CLASSES[distance]} ${
                open ? 'cursor-pointer' : 'cursor-not-allowed text-stone-400 line-through'
              } ${selected ? 'font-semibold text-teal-900' : open ? 'text-stone-900' : ''}`}
            >
              {formatTime(slot)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TimeWheel;
