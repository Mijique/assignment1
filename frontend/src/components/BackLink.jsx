import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { textLink } from './styles.js';

function BackLink({ to, children }) {
  return (
    <Link to={to} className={`${textLink} mb-6 inline-flex min-h-6 items-center gap-1.5 text-sm no-underline`}>
      <Icon name="arrowLeft" className="size-4" />
      {children}
    </Link>
  );
}

export default BackLink;
