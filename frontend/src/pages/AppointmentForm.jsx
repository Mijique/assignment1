import { useCallback, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Icon from '../components/Icon.jsx';
import FieldError from '../components/FieldError.jsx';
import FormAlert from '../components/FormAlert.jsx';
import MonthCalendar, { BOOKING_WINDOW_DAYS } from '../components/MonthCalendar.jsx';
import TimeWheel, { formatSlot, isSlotPast } from '../components/TimeWheel.jsx';
import PickerField from '../components/PickerField.jsx';
import { appointmentService, PURPOSE_CATEGORIES } from '../services/appointmentService.js';
import {
  buttonPrimary,
  buttonSecondary,
  card,
  fieldHint,
  fieldLabel,
  motionReveal,
  motionState,
  optionGroup,
  pageHeading,
  pageShell,
  textLink,
} from '../components/styles.js';

// Short descriptions shown under each purpose option. Keys must match PURPOSE_CATEGORIES.
const PURPOSE_HINTS = {
  Academic: 'Studies, exams, study stress',
  Career: 'Internships, jobs, future plans',
  Personal: 'Wellbeing, relationships, life events',
  Other: 'Anything else you want to talk about',
};

// Today as YYYY-MM-DD in the student's own time zone.
const todayString = () => {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const validate = (form) => {
  const errors = {};
  if (!form.preferred_date) errors.preferred_date = 'Choose your preferred date.';
  else if (form.preferred_date < todayString()) errors.preferred_date = 'That date has passed. Choose another day.';
  // Only ask for a time once a date is picked; the slots appear after that.
  if (form.preferred_date && !form.preferred_time) errors.preferred_time = 'Choose a time slot.';
  else if (isSlotPast(form.preferred_date, form.preferred_time, todayString()))
    errors.preferred_time = 'That time has passed. Choose a later slot.';
  if (!form.purpose_category) errors.purpose_category = 'Choose what the session is about.';
  return errors;
};

// "Wed, 16 Dec · 10:30 am" — confirms the choice in one line.
const summarise = (dateKey, time) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Intl.DateTimeFormat('en-MY', { weekday: 'short', day: 'numeric', month: 'short' }).format(
    new Date(year, month - 1, day)
  );
  const clock = new Intl.DateTimeFormat('en-MY', { hour: 'numeric', minute: '2-digit' }).format(
    new Date(2000, 0, 1, hours, minutes)
  );
  return `${date} · ${clock}`;
};

// "Wed, 16 Dec" for the date field.
const shortDate = (dateKey) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Intl.DateTimeFormat('en-MY', { weekday: 'short', day: 'numeric', month: 'short' }).format(
    new Date(year, month - 1, day)
  );
};

// One outlined icon per purpose category, shown on its card.
const PURPOSE_ICONS = { Academic: 'book', Career: 'briefcase', Personal: 'heart', Other: 'chat' };

const FIELD_ORDER = ['preferred_date', 'preferred_time', 'purpose_category'];

// v0.1: add mode only. Edit mode (FR4) is added in v0.2.
function AppointmentForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    preferred_date: '',
    preferred_time: '',
    purpose_category: '',
  });
  const [touched, setTouched] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [openPicker, setOpenPicker] = useState(null); // 'date' | 'time' | null
  const dateRef = useRef(null); // date field button
  const timeRef = useRef(null); // time field button
  const purposeRef = useRef(null);

  // Closing marks the field as visited and, unless the person tapped elsewhere,
  // returns focus to the field button.
  const closeDate = useCallback((reason) => {
    setOpenPicker((current) => (current === 'date' ? null : current));
    setTouched((prev) => ({ ...prev, preferred_date: true }));
    if (reason !== 'outside') dateRef.current?.focus();
  }, []);

  const closeTime = useCallback((reason) => {
    setOpenPicker((current) => (current === 'time' ? null : current));
    setTouched((prev) => ({ ...prev, preferred_time: true }));
    if (reason !== 'outside') timeRef.current?.focus();
  }, []);

  const errors = validate(form);
  const visibleError = (field) => (touched[field] ? errors[field] : '');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      // Picking today can close slots that have already passed; drop a time that is no longer open.
      if (name === 'preferred_date' && next.preferred_time && isSlotPast(value, next.preferred_time, todayString())) {
        next.preferred_time = '';
      }
      return next;
    });
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  // Picking a date closes the calendar; if no time is set yet, the time picker opens next.
  const handleDatePick = (event) => {
    handleChange(event);
    const keepsTime = form.preferred_time && !isSlotPast(event.target.value, form.preferred_time, todayString());
    if (keepsTime) closeDate('select');
    else setOpenPicker('time');
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched({ preferred_date: true, preferred_time: true, purpose_category: true });
    const firstInvalid = FIELD_ORDER.find((field) => errors[field]);
    if (firstInvalid) {
      const refs = { preferred_date: dateRef, preferred_time: timeRef, purpose_category: purposeRef };
      refs[firstInvalid].current?.focus();
      return;
    }

    setError('');
    setSaving(true);
    try {
      await appointmentService.createAppointment(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save the appointment.');
      setSaving(false);
    }
  };

  const describedBy = (field, hasHint) =>
    [hasHint ? `${field}-hint` : '', visibleError(field) ? `${field}-error` : ''].filter(Boolean).join(' ') ||
    undefined;

  return (
    <div className={pageShell}>
      <Header />
      <main id="main" tabIndex={-1} className={`mx-auto w-full max-w-2xl flex-1 px-4 py-8 focus:outline-none sm:px-6 sm:py-10 ${motionReveal}`}>
        <Link to="/" className={`${textLink} mb-6 inline-flex items-center gap-1.5 text-sm no-underline`}>
          <Icon name="arrowLeft" className="size-4" />
          Back to my appointments
        </Link>

        <h1 className={pageHeading}>Request appointment</h1>
        <p className="mt-2 text-stone-600">
          Tell us when suits you. Your request starts as Pending until the counselling centre reviews it.
        </p>

        <form onSubmit={handleSubmit} noValidate className={`${card} mt-8 p-5 sm:p-7`}>
          <FormAlert message={error} />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <PickerField
                id="preferred_date"
                label="Preferred date"
                icon="calendar"
                valueText={form.preferred_date ? shortDate(form.preferred_date) : ''}
                placeholder="Choose date"
                open={openPicker === 'date'}
                onToggle={() => (openPicker === 'date' ? closeDate('toggle') : setOpenPicker('date'))}
                onClose={closeDate}
                invalid={Boolean(visibleError('preferred_date'))}
                describedBy={visibleError('preferred_date') ? 'preferred_date-error' : undefined}
                triggerRef={dateRef}
              >
                <MonthCalendar
                  name="preferred_date"
                  value={form.preferred_date}
                  onChange={handleDatePick}
                  onBlur={handleBlur}
                  invalid={Boolean(visibleError('preferred_date'))}
                  describedBy="preferred_date-hint"
                />
                <p id="preferred_date-hint" className="px-2 pt-2 text-xs text-stone-500">
                  Weekdays only, up to {BOOKING_WINDOW_DAYS} days ahead.
                </p>
              </PickerField>
              <FieldError id="preferred_date-error" message={visibleError('preferred_date')} />
            </div>

            <div>
              <PickerField
                id="preferred_time"
                label="Preferred time"
                icon="clock"
                valueText={form.preferred_time ? formatSlot(form.preferred_time) : ''}
                placeholder={form.preferred_date ? 'Choose time' : 'Date first'}
                muted={!form.preferred_date}
                open={openPicker === 'time'}
                onToggle={() => {
                  // Without a date there are no times to show, so open the calendar instead.
                  if (!form.preferred_date) setOpenPicker('date');
                  else if (openPicker === 'time') closeTime('toggle');
                  else setOpenPicker('time');
                }}
                onClose={closeTime}
                invalid={Boolean(visibleError('preferred_time'))}
                describedBy={visibleError('preferred_time') ? 'preferred_time-error' : undefined}
                triggerRef={timeRef}
                align="right"
              >
                {form.preferred_date && (
                  <TimeWheel
                    key={form.preferred_date}
                    name="preferred_time"
                    value={form.preferred_time}
                    dateKey={form.preferred_date}
                    todayKey={todayString()}
                    onChange={handleChange}
                    onCommit={() => closeTime('select')}
                    onBlur={handleBlur}
                    invalid={Boolean(visibleError('preferred_time'))}
                    labelledBy="preferred_time-label"
                    describedBy="preferred_time-hint"
                  />
                )}
                <p id="preferred_time-hint" className="px-1 pt-2 text-center text-xs text-stone-500">
                  Scroll, then stop on a time.
                </p>
              </PickerField>
              <FieldError id="preferred_time-error" message={visibleError('preferred_time')} />
            </div>
          </div>

          <div aria-live="polite" className={form.preferred_date && form.preferred_time ? 'mt-4 min-h-11' : 'mt-1'}>
            {form.preferred_date && form.preferred_time && !errors.preferred_date && !errors.preferred_time && (
              <p
                key={`${form.preferred_date}-${form.preferred_time}`}
                className={`inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-50 px-3.5 text-sm font-semibold text-teal-900 tabular-nums ring-1 ring-teal-700/15 ring-inset ${motionReveal}`}
              >
                <Icon name="check" className="size-4 text-teal-700" />
                {summarise(form.preferred_date, form.preferred_time)}
              </p>
            )}
          </div>

          <fieldset
            className="mt-6"
            aria-invalid={Boolean(visibleError('purpose_category'))}
            aria-describedby={describedBy('purpose_category', true)}
          >
            <legend className={fieldLabel}>Purpose category</legend>
            <p id="purpose_category-hint" className={fieldHint}>
              Pick the closest match. You can explain more during the session.
            </p>
            <div className={`mt-3 grid gap-2 sm:grid-cols-2 ${optionGroup(Boolean(visibleError('purpose_category')))}`}>
              {PURPOSE_CATEGORIES.map((category, index) => (
                <label
                  key={category}
                  className={`group relative flex cursor-pointer items-center gap-3 rounded-lg bg-stone-100 p-3.5 ring-1 ring-transparent ring-inset hover:bg-stone-200/70 has-checked:bg-teal-50 has-checked:ring-teal-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-700 active:scale-[0.99] motion-reduce:active:scale-100 ${motionState}`}
                >
                  <input
                    ref={index === 0 ? purposeRef : undefined}
                    type="radio"
                    name="purpose_category"
                    value={category}
                    checked={form.purpose_category === category}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="peer sr-only"
                  />
                  <span
                    className={`grid size-10 shrink-0 place-items-center rounded-lg bg-white text-stone-600 shadow-xs ring-1 ring-stone-900/5 group-has-checked:bg-teal-700 group-has-checked:text-white group-has-checked:ring-teal-700 ${motionState}`}
                    aria-hidden="true"
                  >
                    <Icon name={PURPOSE_ICONS[category]} className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-stone-900">{category}</span>
                    <span className="block text-sm text-stone-600">{PURPOSE_HINTS[category]}</span>
                  </span>
                  <span
                    className={`grid size-5 shrink-0 place-items-center self-start rounded-full border-2 border-stone-400 bg-white peer-checked:border-teal-700 peer-checked:bg-teal-700 ${motionState}`}
                    aria-hidden="true"
                  >
                    <span className={`size-1.5 scale-50 rounded-full bg-white opacity-0 group-has-checked:scale-100 group-has-checked:opacity-100 ${motionState}`} />
                  </span>
                </label>
              ))}
            </div>
            <FieldError id="purpose_category-error" message={visibleError('purpose_category')} />
          </fieldset>

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-stone-200 pt-6 sm:flex-row sm:justify-end">
            <Link to="/" className={buttonSecondary}>
              Cancel
            </Link>
            <button type="submit" disabled={saving} className={buttonPrimary}>
              {saving ? 'Sending request…' : 'Submit request'}
            </button>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
}

export default AppointmentForm;
