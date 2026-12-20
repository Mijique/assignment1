import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import Icon from '../components/Icon.jsx';
import BackLink from '../components/BackLink.jsx';
import ErrorState from '../components/ErrorState.jsx';
import Spinner from '../components/Spinner.jsx';
import FieldError from '../components/FieldError.jsx';
import FormAlert from '../components/FormAlert.jsx';
import MonthCalendar, { BOOKING_WINDOW_DAYS } from '../components/MonthCalendar.jsx';
import TimeWheel, { isSlotPast } from '../components/TimeWheel.jsx';
import PickerField from '../components/PickerField.jsx';
import PurposeIcon from '../components/PurposeIcon.jsx';
import PurposeSelect from '../components/PurposeSelect.jsx';
import { appointmentService, PURPOSE_CATEGORIES } from '../services/appointmentService.js';
import { formatShortDate, formatTime, todayLocalIso } from '../utils/format.js';
import {
  buttonPrimary,
  buttonSecondary,
  card,
  fieldHint,
  motionReveal,
  pageHeading,
  pageNarrow,
  pageShell,
} from '../components/styles.js';

// Short descriptions shown under each purpose option. Keys must match PURPOSE_CATEGORIES.
const PURPOSE_HINTS = {
  Academic: 'Studies, exams, study stress',
  Career: 'Internships, jobs, future plans',
  Personal: 'Wellbeing, relationships, life events',
  Other: 'Anything else you want to talk about',
};

const PROCESSED_MESSAGE = 'This appointment has been processed and can no longer be changed.';

// An edit may keep the appointment's existing date and time, even if they have passed.
const isTimeClosed = (date, time, original) =>
  !(date === original.preferred_date && time === original.preferred_time) && isSlotPast(date, time, todayLocalIso());

const validate = (form, original) => {
  const errors = {};
  if (!form.preferred_date) errors.preferred_date = 'Choose your preferred date.';
  else if (form.preferred_date < todayLocalIso() && form.preferred_date !== original.preferred_date)
    errors.preferred_date = 'That date has passed. Choose another day.';
  // Only ask for a time once a date is picked; the slots appear after that.
  if (form.preferred_date && !form.preferred_time) errors.preferred_time = 'Choose a time slot.';
  else if (form.preferred_time && isTimeClosed(form.preferred_date, form.preferred_time, original))
    errors.preferred_time = 'That time has passed. Choose a later slot.';
  if (!form.purpose_category) errors.purpose_category = 'Choose what the session is about.';
  return errors;
};

const EMPTY_FORM = { preferred_date: '', preferred_time: '', purpose_category: '' };

const FIELD_ORDER = ['preferred_date', 'preferred_time', 'purpose_category'];

// FR2 add (/appointments/new) and FR4 edit (/appointments/:id/edit, Pending only).
// Keyed by route so moving between add and edit (or two edits) starts with fresh state.
function AppointmentForm() {
  const { id } = useParams();
  return <AppointmentFormContent key={id || 'new'} id={id} />;
}

function AppointmentFormContent({ id }) {
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState('Pending');
  // What the appointment had when loaded (edit mode); its date may already be in the past.
  const [original, setOriginal] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [touched, setTouched] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [openPicker, setOpenPicker] = useState(null); // 'date' | 'time' | 'purpose' | null
  const dateRef = useRef(null); // date field button
  const timeRef = useRef(null); // time field button
  const purposeRef = useRef(null);

  useEffect(() => {
    if (!isEdit) return undefined;
    let ignore = false;

    const load = async () => {
      try {
        const { appointment } = await appointmentService.getAppointmentById(id);
        if (!ignore) {
          const loaded = {
            preferred_date: appointment.preferred_date,
            preferred_time: appointment.preferred_time,
            purpose_category: appointment.purpose_category,
          };
          setForm(loaded);
          setOriginal(loaded);
          setStatus(appointment.status);
        }
      } catch (err) {
        if (!ignore) {
          setLoadError(
            err.response?.status === 404
              ? 'Appointment not found'
              : err.response?.data?.message || 'Unable to load the appointment.'
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [id, isEdit]);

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

  const closePurpose = useCallback((reason) => {
    setOpenPicker((current) => (current === 'purpose' ? null : current));
    setTouched((prev) => ({ ...prev, purpose_category: true }));
    if (reason !== 'outside') purposeRef.current?.focus();
  }, []);

  const errors = validate(form, original);
  const visibleError = (field) => (touched[field] ? errors[field] : '');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      // Picking today can close slots that have already passed; drop a time that is no longer open.
      if (name === 'preferred_date' && next.preferred_time && isTimeClosed(value, next.preferred_time, original)) {
        next.preferred_time = '';
      }
      return next;
    });
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  // Picking a date closes the calendar; if no time is set yet, the time picker opens next.
  const handleDatePick = (event) => {
    handleChange(event);
    const keepsTime = form.preferred_time && !isTimeClosed(event.target.value, form.preferred_time, original);
    if (keepsTime) closeDate('select');
    else setOpenPicker('time');
  };

  const handlePurposePick = (category) => {
    handleChange({ target: { name: 'purpose_category', value: category } });
    closePurpose('select');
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
      if (isEdit) {
        await appointmentService.updateAppointment(id, form);
        navigate(`/appointments/${id}`);
      } else {
        await appointmentService.createAppointment(form);
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save the appointment.');
      setSaving(false);
    }
  };

  const backLink = isEdit ? `/appointments/${id}` : '/';

  const describedBy = (field, hasHint) =>
    [hasHint ? `${field}-hint` : '', visibleError(field) ? `${field}-error` : ''].filter(Boolean).join(' ') ||
    undefined;

  return (
    <div className={pageShell}>
      <Header />
      <main id="main" tabIndex={-1} className={pageNarrow}>
        <BackLink to={backLink}>{isEdit ? 'Back to appointment' : 'Back to my appointments'}</BackLink>

        <h1 className={pageHeading}>{isEdit ? 'Edit appointment' : 'Request appointment'}</h1>
        {status === 'Pending' && (
          <p className="mt-2 text-stone-600">
            {isEdit
              ? 'You can change your request while it is still Pending.'
              : 'Tell us when suits you. Your request starts as Pending until the counselling centre reviews it.'}
          </p>
        )}

        {loading && <Spinner label="Loading the appointment" />}

        {!loading && loadError && (
          <div className="mt-8">
            <ErrorState title="We couldn't load this appointment" message={loadError} />
          </div>
        )}

        {!loading && !loadError && status !== 'Pending' && (
          <p className="mt-8 rounded-lg bg-stone-100 px-3.5 py-3 text-stone-700">{PROCESSED_MESSAGE}</p>
        )}

        {!loading && !loadError && status === 'Pending' && (
          <form onSubmit={handleSubmit} noValidate className={`${card} mt-8 p-5 sm:p-7`}>
            <FormAlert message={error} />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <PickerField
                  id="preferred_date"
                  label="Preferred date"
                  icon="calendar"
                  valueText={form.preferred_date ? formatShortDate(form.preferred_date) : ''}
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
                    key={original.preferred_date}
                    value={form.preferred_date}
                    keepDate={original.preferred_date}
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
                  valueText={form.preferred_time ? formatTime(form.preferred_time) : ''}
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
                      keepDate={original.preferred_date}
                      keepTime={original.preferred_time}
                      dateKey={form.preferred_date}
                      todayKey={todayLocalIso()}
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
                  {formatShortDate(form.preferred_date)} · {formatTime(form.preferred_time)}
                </p>
              )}
            </div>

            <div className="mt-5">
              <PickerField
                id="purpose_category"
                label="Purpose category"
                icon={<PurposeIcon category={form.purpose_category} className="size-5 text-teal-700" />}
                valueText={form.purpose_category}
                placeholder="Choose a category"
                open={openPicker === 'purpose'}
                onToggle={() => (openPicker === 'purpose' ? closePurpose('toggle') : setOpenPicker('purpose'))}
                onClose={closePurpose}
                invalid={Boolean(visibleError('purpose_category'))}
                describedBy={describedBy('purpose_category', true)}
                triggerRef={purposeRef}
                popoverClassName="w-full p-1.5"
                chevronClassName=""
              >
                <PurposeSelect
                  name="purpose_category"
                  value={form.purpose_category}
                  options={PURPOSE_CATEGORIES}
                  hints={PURPOSE_HINTS}
                  onSelect={handlePurposePick}
                  onClose={closePurpose}
                  labelledBy="purpose_category-label"
                />
              </PickerField>
              <FieldError id="purpose_category-error" message={visibleError('purpose_category')} />
              <p id="purpose_category-hint" className={fieldHint}>
                Pick the closest match. You can explain more during the session.
              </p>
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-stone-200 pt-6 sm:flex-row sm:justify-end">
              <Link to={backLink} className={buttonSecondary}>
                Cancel
              </Link>
              <button type="submit" disabled={saving} className={buttonPrimary}>
                {saving ? (isEdit ? 'Saving…' : 'Sending request…') : isEdit ? 'Save changes' : 'Submit request'}
              </button>
            </div>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default AppointmentForm;
