/** HUMATRIX mark: three dimension nodes (health, education, income) joining one index. */
export default function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M16 19 16 7M16 19 6.5 25M16 19 25.5 25"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="6" r="4" fill="var(--health)" />
      <circle cx="5.5" cy="25.5" r="4" fill="var(--education)" />
      <circle cx="26.5" cy="25.5" r="4" fill="var(--income)" />
      <circle cx="16" cy="19" r="3" fill="currentColor" />
    </svg>
  );
}
