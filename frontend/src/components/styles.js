// Shared Tailwind class strings so every screen uses the same buttons, fields and motion.
// Class names stay as full literals so Tailwind can find them.

// ---- Motion tokens --------------------------------------------------------
// One curve for everything that enters or responds: strong ease-out.
// Durations: 150ms press/hover, 200ms state change, 250ms entrance.
// Tailwind 4 `scale-*` / `translate-*` set the CSS `scale` / `translate` properties,
// so transitions list those names (not `transform`).
// Reduced motion keeps fades and colour changes, and drops movement.

export const EASE_OUT = 'ease-[cubic-bezier(0.23,1,0.32,1)]';

// Hover, focus and selection colour changes on controls.
export const motionState = `transition-[color,background-color,border-color,box-shadow,opacity,scale] duration-150 ${EASE_OUT}`;

// Press feedback for anything tappable.
export const motionPress = 'active:scale-[0.97] motion-reduce:active:scale-100';

// Entrance for cards and list items: fade + 8px rise.
export const motionEnter = `transition-[opacity,translate] duration-250 ${EASE_OUT} starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0`;

// Smaller entrance for messages, page content and revealed sections: fade + 4px rise.
export const motionReveal = `transition-[opacity,translate] duration-200 ${EASE_OUT} starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0`;

// Kept for older imports.
export const enter = motionEnter;

const STAGGER = ['delay-0', 'delay-[40ms]', 'delay-[80ms]', 'delay-[120ms]', 'delay-[160ms]', 'delay-[200ms]'];

// 40ms per item, capped so long lists never wait more than 200ms.
export const staggerDelay = (index) => STAGGER[Math.min(index, STAGGER.length - 1)];

// ---- Controls --------------------------------------------------------------
const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700';

const buttonBase = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold ${motionState} ${motionPress} disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${focusRing}`;

export const buttonPrimary = `${buttonBase} bg-teal-700 text-white hover:bg-teal-800`;

export const buttonSecondary = `${buttonBase} border border-stone-300 bg-white text-stone-800 hover:border-stone-400 hover:bg-stone-50`;

export const textLink = `rounded-sm font-medium text-teal-800 underline decoration-teal-800/30 underline-offset-4 ${motionState} hover:decoration-teal-800 ${focusRing}`;

export const fieldLabel = 'block text-sm font-medium text-stone-800';

export const fieldHint = 'mt-1 text-sm text-stone-600';

export const fieldInput = (invalid) =>
  `mt-1.5 block min-h-11 w-full rounded-lg border bg-white px-3 text-base text-stone-900 caret-teal-700 shadow-xs ${motionState} placeholder:text-stone-500 focus:outline-none focus:ring-3 ${
    invalid
      ? 'border-rose-600 focus:border-rose-600 focus:ring-rose-600/20'
      : 'border-stone-300 hover:border-stone-400 focus:border-teal-700 focus:ring-teal-700/20'
  }`;

// Minimal option chip used by the date and time pickers. The teal fill is a
// separate layer (::before) that fades and scales in, so selection moves smoothly
// from one chip to the next instead of snapping.
export const optionChip = `relative isolate flex cursor-pointer items-center justify-center rounded-lg bg-stone-100 text-stone-800 tabular-nums ${motionState} ${motionPress} hover:bg-stone-200 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-700 has-disabled:cursor-not-allowed has-disabled:bg-transparent has-disabled:hover:bg-transparent has-disabled:text-stone-400 has-disabled:active:scale-100 before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-teal-700 before:opacity-0 before:scale-90 before:transition-[opacity,scale] before:duration-200 before:ease-[cubic-bezier(0.23,1,0.32,1)] has-checked:before:opacity-100 has-checked:before:scale-100 motion-reduce:before:scale-100`;

// Wraps a group of options; turns into a soft rose outline when the group has an error.
export const optionGroup = (invalid) =>
  `rounded-xl p-1.5 -m-1.5 ring-1 ${motionState} ${invalid ? 'ring-rose-600/60 bg-rose-50/40' : 'ring-transparent'}`;

export const card = 'rounded-xl border border-stone-200 bg-white shadow-sm shadow-stone-900/5';

export const pageHeading = 'text-2xl font-semibold tracking-tight text-balance text-stone-900 sm:text-3xl';

export const pageMain = `mx-auto w-full max-w-5xl flex-1 px-4 py-8 focus:outline-none sm:px-6 sm:py-10 ${motionReveal}`;

export const pageShell =
  'flex min-h-dvh flex-col bg-stone-50 text-stone-900 antialiased selection:bg-teal-100 selection:text-teal-950';
