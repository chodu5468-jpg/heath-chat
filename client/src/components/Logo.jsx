// The developer's signature — placed on the auth screens per the brief.
export function DevMark({ onDarkPanel = true }) {
  return (
    <span className={`dev-mark ${onDarkPanel ? 'dev-mark--on-dark' : 'dev-mark--on-light'}`}>
      Ahsan<span className="dev-mark__dot">.</span>Dev
    </span>
  );
}

// The product's own mark — a simple two-stroke flame/roof glyph, not an
// emoji and not a stock icon set.
export function HearthMark({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="icon"
      style={{ width: size, height: size }}
    >
      <path d="M12 3c2 3-3 5-1 9 .6-1 1.4-1.4 2-1 .8 2-.3 5-3 5s-5-2-5-5c0-3 2-4 3-7 .3 1 .8 1.6 1 2 .5-1 1-2 3-3z" />
    </svg>
  );
}
