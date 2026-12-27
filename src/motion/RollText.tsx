/** Letters that roll up one by one on hover. The parent needs the `roll-host` class. */
export function RollText({ children }: { children: string }) {
  const chars = Array.from(children)
  return (
    <span className="roll-text">
      <span className="sr-only">{children}</span>
      <span className="roll-text__row" aria-hidden="true">
        {chars.map((char, i) => (
          <span key={i} className="roll-text__char" style={{ '--i': i } as React.CSSProperties} data-char={char}>
            {char === ' ' ? '\u00a0' : char}
          </span>
        ))}
      </span>
    </span>
  )
}
