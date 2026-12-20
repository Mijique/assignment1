import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';
import { EASE_OUT, motionPress, motionState } from './styles.js';

// A compact field that shows the chosen value and opens a small picker popover under it.
// The popover stays mounted so it can animate out; `invisible` removes it from the tab order.
function PickerField({
  id,
  label,
  icon,
  valueText,
  placeholder,
  open,
  onToggle,
  onClose,
  invalid,
  describedBy,
  triggerRef,
  align = 'left',
  popoverClassName = 'p-3',
  chevronClassName = 'hidden sm:block',
  muted = false,
  children,
}) {
  const wrapperRef = useRef(null);
  const popoverRef = useRef(null);

  // Close on a tap outside, and move focus into the picker when it opens.
  useEffect(() => {
    if (!open) return undefined;
    // Only closing transitions `visibility`, so an opening popover can take focus at once.
    const timer = setTimeout(() => {
      const target = popoverRef.current?.querySelector(
        'input:checked, [role="listbox"], input:not(:disabled), button:not(:disabled)'
      );
      target?.focus({ preventScroll: true });
      // On short screens, scroll just enough to show the whole popover.
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      popoverRef.current?.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    }, 40);
    const handlePointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) onClose('outside');
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open, onClose]);

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && open) {
      event.stopPropagation();
      onClose('escape');
    }
  };

  return (
    <div ref={wrapperRef} className="relative min-w-0" onKeyDown={handleKeyDown}>
      <span id={`${id}-label`} className="block text-sm font-medium text-stone-800">
        {label}
      </span>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        onClick={onToggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={`${id}-popover`}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        className={`mt-1.5 flex min-h-12 w-full cursor-pointer items-center gap-2 rounded-lg border bg-white px-2.5 sm:gap-2.5 sm:px-3 text-left shadow-xs ${motionState} ${motionPress} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
          invalid
            ? 'border-rose-600'
            : open
              ? 'border-teal-700 ring-3 ring-teal-700/15'
              : 'border-stone-300 hover:border-stone-400'
        }`}
      >
        {typeof icon === 'string' ? (
          <Icon name={icon} className={`size-5 ${muted ? 'text-stone-400' : 'text-teal-700'}`} />
        ) : (
          icon
        )}
        <span
          id={`${id}-value`}
          className={`min-w-0 flex-1 truncate text-[15px] tabular-nums ${
            valueText ? 'font-semibold text-stone-900' : 'text-stone-500'
          }`}
        >
          {valueText || placeholder}
        </span>
        <Icon
          name="chevronDown"
          className={`size-4 shrink-0 text-stone-500 ${chevronClassName} transition-[rotate] duration-200 ${EASE_OUT} ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <div
        ref={popoverRef}
        id={`${id}-popover`}
        role="dialog"
        aria-label={label}
        className={`absolute top-full z-30 mt-2 scroll-mb-4 rounded-2xl border border-stone-200 bg-white shadow-lg shadow-stone-900/10 ${EASE_OUT} motion-reduce:scale-100 ${
          align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'
        } ${open ? 'visible scale-100 opacity-100 transition-[opacity,scale] duration-200' : 'pointer-events-none invisible scale-[0.96] opacity-0 transition-[opacity,scale,visibility] duration-150'} ${popoverClassName}`}
      >
        {children}
      </div>
    </div>
  );
}

export default PickerField;
