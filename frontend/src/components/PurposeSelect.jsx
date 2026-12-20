import { useState } from 'react';
import Icon from './Icon.jsx';
import PurposeIcon from './PurposeIcon.jsx';
import { motionState } from './styles.js';

// Dropdown list of purpose categories, shown inside a PickerField popover.
// One list item is active (arrow keys or pointer); Enter, Space or a tap chooses it.
function PurposeSelect({ name, value, options, hints, onSelect, onClose, labelledBy }) {
  const [active, setActive] = useState(0);
  const optionId = (index) => `${name}-option-${index}`;

  const handleKeyDown = (event) => {
    const last = options.length - 1;
    const moves = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(options[active]);
    } else if (event.key === 'Tab') {
      onClose('outside');
    } else if (event.key.length === 1) {
      // Typing a letter jumps to the category that starts with it.
      const match = options.findIndex((option) => option.toLowerCase().startsWith(event.key.toLowerCase()));
      if (match >= 0) setActive(match);
    }
  };

  return (
    <ul
      role="listbox"
      tabIndex={0}
      aria-labelledby={labelledBy}
      aria-activedescendant={optionId(active)}
      onFocus={() => setActive(Math.max(options.indexOf(value), 0))}
      onKeyDown={handleKeyDown}
      className="flex flex-col gap-0.5 focus:outline-none"
    >
      {options.map((option, index) => {
        const selected = option === value;
        return (
          <li
            key={option}
            id={optionId(index)}
            role="option"
            aria-selected={selected}
            onPointerMove={() => setActive(index)}
            onClick={() => onSelect(option)}
            className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 ${motionState} ${
              index === active ? 'bg-stone-100' : ''
            }`}
          >
            <PurposeIcon category={option} className="size-5 shrink-0 text-teal-700" />
            <span className="min-w-0 flex-1">
              <span className={`block text-[15px] font-semibold ${selected ? 'text-teal-900' : 'text-stone-900'}`}>
                {option}
              </span>
              <span className="block text-sm text-stone-600">{hints[option]}</span>
            </span>
            {selected && <Icon name="check" className="size-5 shrink-0 text-teal-700" />}
          </li>
        );
      })}
    </ul>
  );
}

export default PurposeSelect;
