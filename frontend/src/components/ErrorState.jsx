import Icon from './Icon.jsx';
import { buttonSecondary, motionReveal } from './styles.js';

function ErrorState({ title = "We couldn't load the appointments", message, onRetry }) {
  return (
    <div
      role="alert"
      className={`flex flex-col gap-4 rounded-xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center ${motionReveal}`}
    >
      <Icon name="alert" className="size-6 text-rose-700" />
      <div className="flex-1">
        <p className="font-semibold text-rose-900">{title}</p>
        <p className="mt-0.5 text-sm text-rose-800">{message}
          {onRetry && ' Check your connection, then try again.'}</p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className={buttonSecondary}>
          <Icon name="refresh" className="size-4" />
          Try again
        </button>
      )}
    </div>
  );
}

export default ErrorState;
