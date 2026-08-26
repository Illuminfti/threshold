export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <rect x="6" y="8" width="6" height="32" rx="1" fill="currentColor" />
      <rect x="36" y="8" width="6" height="32" rx="1" fill="currentColor" />
      <rect x="6" y="8" width="36" height="6" rx="1" fill="currentColor" />
      <rect x="17" y="28" width="14" height="3" fill="#c9a25a" />
    </svg>
  );
}
