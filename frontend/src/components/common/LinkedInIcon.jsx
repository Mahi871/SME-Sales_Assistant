/** Generic "in" glyph (lucide no longer ships brand icons). */
export function LinkedInIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? "h-4 w-4"}
    >
      <path d="M4 10v10M4 5v.01M9 20v-10M9 14a4 4 0 0 1 8 0v6" />
    </svg>
  );
}
