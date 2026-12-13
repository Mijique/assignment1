// Time slot buttons grouped by morning and afternoon.
// SLOT_GROUPS is a placeholder for the counselling centre's hours — confirm with the client.
export const SLOT_GROUPS = [
  { label: 'Morning', slots: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'] },
  { label: 'Afternoon', slots: ['14:00', '14:30', '15:00', '15:30', '16:00', '16:30'] },
];

// True when the slot is today and its time has already passed.
export const isSlotPast = (dateKey, slot, todayKey) => {
  if (!dateKey || dateKey !== todayKey) return false;
  const [hours, minutes] = slot.split(':').map(Number);
  const now = new Date();
  return hours * 60 + minutes <= now.getHours() * 60 + now.getMinutes();
};

const formatSlot = (slot) => {
  const [hours, minutes] = slot.split(':').map(Number);
  return new Intl.DateTimeFormat('en-MY', { hour: 'numeric', minute: '2-digit' }).format(
    new Date(2000, 0, 1, hours, minutes)
  );
};

function TimeSlots({ name, value, dateKey, todayKey, onChange, onBlur, invalid, inputRef, describedBy }) {
  const firstOpen = SLOT_GROUPS.flatMap((group) => group.slots).find(
    (slot) => !isSlotPast(dateKey, slot, todayKey)
  );

  return (
    <div className="space-y-4" role="radiogroup" aria-describedby={describedBy} aria-invalid={invalid || undefined}>
      {SLOT_GROUPS.map((group) => (
        <div key={group.label} role="group" aria-label={group.label}>
          <p className="mb-2 text-xs font-medium tracking-wide text-stone-600 uppercase" aria-hidden="true">
            {group.label}
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {group.slots.map((slot) => {
              const past = isSlotPast(dateKey, slot, todayKey);
              return (
                <label
                  key={slot}
                  className={`flex min-h-11 items-center justify-center rounded-lg border text-sm font-semibold text-stone-900 tabular-nums transition-[border-color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] has-checked:border-teal-700 has-checked:bg-teal-700 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-700 has-disabled:cursor-not-allowed has-disabled:border-transparent has-disabled:bg-stone-100 has-disabled:text-stone-400 has-disabled:line-through ${
                    invalid ? 'border-rose-600' : 'border-stone-300'
                  } ${past ? '' : 'cursor-pointer bg-white hover:border-stone-400 active:scale-[0.96] motion-reduce:active:scale-100'}`}
                >
                  <input
                    ref={slot === firstOpen ? inputRef : undefined}
                    type="radio"
                    name={name}
                    value={slot}
                    checked={value === slot}
                    disabled={past}
                    onChange={onChange}
                    onBlur={onBlur}
                    className="sr-only"
                    aria-label={`${group.label}, ${formatSlot(slot)}`}
                  />
                  <span aria-hidden="true">{formatSlot(slot)}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default TimeSlots;
