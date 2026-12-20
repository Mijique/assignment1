import Icon from './Icon.jsx';
import { motionReveal } from './styles.js';

// Sits under its field; the field points to it with aria-describedby.
function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p
      id={id}
      className={`mt-1.5 flex items-start gap-1.5 text-sm font-medium text-rose-700 ${motionReveal}`}
    >
      <Icon name="alert" className="mt-px size-4" />
      {message}
    </p>
  );
}

export default FieldError;
