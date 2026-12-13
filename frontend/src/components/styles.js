// Shared Tailwind class strings so every screen uses the same buttons, fields and motion.
// Motion: strong ease-out, 150ms press feedback, 300ms list entry. Reduced motion keeps fades only.

const EASE_OUT = 'ease-[cubic-bezier(0.23,1,0.32,1)]';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700';

const buttonBase = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-[background-color,border-color,transform] duration-150 ${EASE_OUT} active:scale-[0.97] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${focusRing}`;

export const buttonPrimary = `${buttonBase} bg-teal-700 text-white hover:bg-teal-800`;

export const buttonSecondary = `${buttonBase} border border-stone-300 bg-white text-stone-800 hover:border-stone-400 hover:bg-stone-50`;

export const textLink = `rounded-sm font-medium text-teal-800 underline decoration-teal-800/30 underline-offset-4 hover:decoration-teal-800 ${focusRing}`;

export const fieldLabel = 'block text-sm font-medium text-stone-800';

export const fieldHint = 'mt-1 text-sm text-stone-600';

export const fieldInput = (invalid) =>
  `mt-1.5 block min-h-11 w-full rounded-lg border bg-white px-3 text-base text-stone-900 caret-teal-700 shadow-xs transition-[border-color,box-shadow] duration-150 placeholder:text-stone-500 focus:outline-none focus:ring-3 ${
    invalid
      ? 'border-rose-600 focus:border-rose-600 focus:ring-rose-600/20'
      : 'border-stone-300 hover:border-stone-400 focus:border-teal-700 focus:ring-teal-700/20'
  }`;

export const card = 'rounded-xl border border-stone-200 bg-white shadow-sm shadow-stone-900/5';

// Fade + 8px rise when a card mounts. Static class names so Tailwind can find them.
export const enter = `transition-[opacity,translate] duration-300 ${EASE_OUT} starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0`;

const STAGGER = ['delay-0', 'delay-[40ms]', 'delay-[80ms]', 'delay-[120ms]', 'delay-[160ms]', 'delay-[200ms]'];

export const staggerDelay = (index) => STAGGER[Math.min(index, STAGGER.length - 1)];

export const pageHeading = 'text-2xl font-semibold tracking-tight text-balance text-stone-900 sm:text-3xl';

export const pageMain = 'mx-auto w-full max-w-5xl flex-1 px-4 py-8 focus:outline-none sm:px-6 sm:py-10';

export const pageShell =
  'flex min-h-dvh flex-col bg-stone-50 text-stone-900 antialiased selection:bg-teal-100 selection:text-teal-950';
