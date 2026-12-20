// Two overlapping speech shapes: a student and a counsellor in conversation.
function LogoMark({ className = 'size-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill="currentColor" />
      <path
        d="M8 10.5A3.5 3.5 0 0 1 11.5 7h6A3.5 3.5 0 0 1 21 10.5v3a3.5 3.5 0 0 1-3.5 3.5H13l-3.6 2.7a.6.6 0 0 1-.96-.48V16.3A3.5 3.5 0 0 1 8 13.5Z"
        fill="#fff"
      />
      <path
        d="M14.5 19.5h4l3.6 2.7a.6.6 0 0 0 .96-.48V19.4A3.5 3.5 0 0 0 25 16.5v-2A3.5 3.5 0 0 0 23 11.3"
        fill="none"
        stroke="#99f6e4"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default LogoMark;
