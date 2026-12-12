export type Dimension = "health" | "education" | "income";

/** Maps the names returned by dimensions() in shared/inference.mjs to a dimension key. */
export const dimensionKey = (name: string): Dimension =>
  name === "Health" ? "health" : name === "Education" ? "education" : "income";

/**
 * One glyph per HDI dimension. Colour comes from the surrounding [data-dim]
 * (see components.css), so the glyph always matches its dimension's identity.
 * Decorative: the dimension name is always shown as text next to it.
 */
export default function DimensionGlyph({
  dimension,
  size = 20,
  className = "",
}: {
  dimension: Dimension;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={`dimension-glyph ${className}`}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {dimension === "health" ? (
        <>
          <path d="M16 27S4 20 4 11a6 6 0 0 1 12-1 6 6 0 0 1 12 1c0 9-12 16-12 16Z" />
          <path d="M4 16h6l3-5 4 10 3-5h8" />
        </>
      ) : dimension === "education" ? (
        <>
          <path d="M16 9C12 6 7 6 3 8v17c4-2 9-2 13 1 4-3 9-3 13-1V8c-4-2-9-2-13 1Z" />
          <path d="M16 9v17M7 12h5M7 16h5M21 12h4M21 16h4" />
        </>
      ) : (
        <>
          <path d="m4 16 12-9 12 9M7 14v13h18V14M13 27v-8h6v8" />
          <path d="M20 7V4h5v7M3 27h26" />
        </>
      )}
    </svg>
  );
}
