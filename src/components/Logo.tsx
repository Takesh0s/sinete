/** Emblem: a wax seal with a compass rose. Colors are fixed (brand asset). */
export function Emblem({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" aria-hidden>
      <path
        d="M80 3.75L88.5 11.5L99.75 9.25L105.75 19L117 20.5L119.25 31.75L129.25 37L127.75 48.25L136 56L131.5 66.5L137.25 76.25L129.75 84.75L131.25 96L121 101L118.75 112.25L107.5 113.75L101.5 123.5L90.25 121.25L80 156.25L71.5 148.5L60.25 150.75L54.25 141L43 139.5L40.75 128.25L30.75 123L32.25 111.75L24 104L28.5 93.5L22.75 83.75L30.25 75.25L28.75 64L39 59L41.25 47.75L52.5 46.25L58.5 36.5L69.75 38.75L80 3.75Z"
        fill="#A3312A"
      />
      <circle cx="80" cy="80" r="55" stroke="#F4EDE0" strokeWidth="3" />
      <circle
        cx="80"
        cy="80"
        r="47.5"
        stroke="#F4EDE0"
        strokeWidth="1.5"
        strokeDasharray="3.75 3.75"
      />
      <path
        d="M80 37.5L88 72L122.5 80L88 88L80 122.5L72 88L37.5 80L72 72L80 37.5Z"
        fill="#F4EDE0"
      />
      <path
        d="M97.6777 62.3223L85.6569 80L97.6777 97.6777L80 85.6568L62.3223 97.6777L74.3431 80L62.3223 62.3223L80 74.3431L97.6777 62.3223Z"
        fill="#A3312A"
      />
      <circle cx="80" cy="80" r="6" fill="#A3312A" />
    </svg>
  );
}

export function Logo({ size = 48 }: { size?: number }) {
  return (
    <span className="logo">
      <Emblem size={size} />
      <span className="logo__word" style={{ fontSize: Math.round(size * 0.625) }}>
        Sinete
      </span>
    </span>
  );
}
