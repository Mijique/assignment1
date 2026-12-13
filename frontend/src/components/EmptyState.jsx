import Icon from './Icon.jsx';
import { card, motionReveal } from './styles.js';

function EmptyState({ title, children, action }) {
  return (
    <div className={`${card} flex flex-col items-center px-6 py-12 text-center ${motionReveal}`}>
      <span className="grid size-12 place-items-center rounded-full bg-teal-50 text-teal-700">
        <Icon name="inbox" className="size-6" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-stone-900">{title}</h2>
      <p className="mt-1 max-w-sm text-pretty text-stone-600">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export default EmptyState;
