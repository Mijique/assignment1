import Icon from './Icon.jsx';

// Sits under its field; the field points to it with aria-describedby.
function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p
      id={id}
      className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-rose-700 transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0"
    >
      <Icon name="alert" className="mt-px size-4" />
      {message}
    </p>
  );
}

export default FieldError;
