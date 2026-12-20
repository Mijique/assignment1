import Icon from './Icon.jsx';
import { motionReveal } from './styles.js';

// Server-side error shown above a form (e.g. wrong password, API rejected the request).
function FormAlert({ message }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className={`mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-900 ${motionReveal}`}
    >
      <Icon name="alert" className="mt-px size-5 text-rose-700" />
      <p>{message}</p>
    </div>
  );
}

export default FormAlert;
