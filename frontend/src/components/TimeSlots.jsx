import { motionReveal, optionChip, optionGroup } from './styles.js';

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
    <div
      role="radiogroup"
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className={`${optionGroup(invalid)} space-y-3`}
    >
      {SLOT_GROUPS.map((group, groupIndex) => (
        <div
          key={group.label}
          role="group"
          aria-label={group.label}
          className={`${motionReveal} ${groupIndex === 1 ? 'delay-[60ms]' : 'delay-0'}`}
        >
          <p className="mb-1.5 text-xs font-medium text-stone-500" aria-hidden="true">
            {group.label}
          </p>
          <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
            {group.slots.map((slot) => {
              const past = isSlotPast(dateKey, slot, todayKey);
              return (
                <label key={slot} className={`${optionChip} min-h-11 text-sm font-semibold has-disabled:line-through`}>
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
