import type { ReactNode } from "react";

/**
 * Minimal inline math typesetting for the HDI walkthrough: stacked fractions,
 * a cube root with a vinculum, and upright text variables. Everything is a
 * <span> so it can sit inside a <p>. Screen readers get one linear reading
 * from `label`; the visual layout is hidden from them.
 */
export function MathExpr({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="math" role="math" aria-label={label}>
      <span className="math-body" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

/** A stacked fraction; nests for compound fractions. */
export function Frac({ num, den }: { num: ReactNode; den: ReactNode }) {
  return (
    <span className="math-frac">
      <span className="math-num">{num}</span>
      <span className="math-den">{den}</span>
    </span>
  );
}

/** ∛ with a raised index and an overbar spanning the radicand. */
export function CubeRoot({ children }: { children: ReactNode }) {
  return (
    <span className="math-root">
      <span className="math-root-index">3</span>
      <svg className="math-root-sign" viewBox="0 0 12 24" preserveAspectRatio="none" focusable="false">
        <path d="M0.5 14.5 L3 13 L7 23 L11.5 0.75 L12 0.75" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="math-radicand">{children}</span>
    </span>
  );
}

/** Upright text inside an expression, like \text{…}. */
export function V({ children }: { children: ReactNode }) {
  return <span className="math-text">{children}</span>;
}

/** Operators with consistent spacing. */
export function Op({ children }: { children: ReactNode }) {
  return <span className="math-op">{children}</span>;
}
