import Icon from './Icon.jsx';

// One outlined icon per purpose category. Keys must match PURPOSE_CATEGORIES.
const PURPOSE_ICONS = { Academic: 'book', Career: 'briefcase', Personal: 'heart', Other: 'chat' };

function PurposeIcon({ category, className }) {
  return <Icon name={PURPOSE_ICONS[category] || 'tag'} className={className} />;
}

export default PurposeIcon;
