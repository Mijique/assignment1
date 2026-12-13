import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Icon from '../components/Icon.jsx';
import FieldError from '../components/FieldError.jsx';
import FormAlert from '../components/FormAlert.jsx';
import MonthCalendar, { BOOKING_WINDOW_DAYS } from '../components/MonthCalendar.jsx';
import TimeWheel, { isSlotPast } from '../components/TimeWheel.jsx';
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
  const dateRef = useRef(null);
  const timeRef = useRef(null);
  const purposeRef = useRef(null);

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

          <fieldset aria-invalid={Boolean(visibleError('preferred_date'))}>
            <legend className={fieldLabel}>Preferred date</legend>
            <p id="preferred_date-hint" className={fieldHint}>
              Weekdays only, up to {BOOKING_WINDOW_DAYS} days ahead.
            </p>
            <div className="mt-3">
              <MonthCalendar
                name="preferred_date"
                value={form.preferred_date}
                onChange={handleChange}
                onBlur={handleBlur}
                invalid={Boolean(visibleError('preferred_date'))}
                inputRef={dateRef}
                describedBy={describedBy('preferred_date', true)}
              />
            </div>
            <FieldError id="preferred_date-error" message={visibleError('preferred_date')} />
          </fieldset>

          <fieldset className="mt-7" aria-invalid={Boolean(visibleError('preferred_time'))}>
            <legend id="preferred_time-label" className={fieldLabel}>
              Preferred time
            </legend>
            <p id="preferred_time-hint" className={fieldHint}>
              {form.preferred_date
                ? 'Scroll or use the arrow keys, then stop on a time.'
                : 'Pick a date first to see the open times.'}
            </p>
            {form.preferred_date ? (
              <div className={`mt-3 ${motionReveal}`}>
                <TimeWheel
                  key={form.preferred_date}
                  name="preferred_time"
                  value={form.preferred_time}
                  dateKey={form.preferred_date}
                  todayKey={todayString()}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  invalid={Boolean(visibleError('preferred_time'))}
                  inputRef={timeRef}
                  labelledBy="preferred_time-label"
                  describedBy={describedBy('preferred_time', true)}
                />
              </div>
            ) : null}
            <FieldError id="preferred_time-error" message={visibleError('preferred_time')} />
          </fieldset>

          <div aria-live="polite" className={form.preferred_date ? "mt-5 min-h-11" : "mt-1"}>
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
                  className={`group relative flex cursor-pointer items-start gap-3 rounded-lg bg-stone-100 p-3.5 ring-1 ring-transparent ring-inset hover:bg-stone-200/70 has-checked:bg-teal-50 has-checked:ring-teal-700 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-700 active:scale-[0.99] motion-reduce:active:scale-100 ${motionState}`}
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
                    className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 border-stone-400 bg-white peer-checked:border-teal-700 peer-checked:bg-teal-700 ${motionState}`}
                    aria-hidden="true"
                  >
                    <span className={`size-1.5 scale-50 rounded-full bg-white opacity-0 group-has-checked:scale-100 group-has-checked:opacity-100 ${motionState}`} />
                  </span>
                  <span>
                    <span className="block font-semibold text-stone-900">{category}</span>
                    <span className="block text-sm text-stone-600">{PURPOSE_HINTS[category]}</span>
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
