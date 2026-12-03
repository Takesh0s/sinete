/**
 * "Ilustração/Mapa": the hand-drawn map of the design system. It is an
 * illustration on purpose — Sinete never shows exact hiding places.
 */
export function MapIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`map-art ${className}`}
      viewBox="0 0 960 560"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden
    >
      <rect width="960" height="560" fill="var(--map-land)" />
      <g stroke="var(--map-contour)" strokeWidth="1.5">
        <path d="M-20 120C120 60 260 180 420 110C580 40 720 40 980 140" />
        <path d="M-20 170C140 110 280 230 440 160C600 90 740 90 980 190" />
        <path d="M-20 420C160 360 300 470 500 400C700 330 800 330 980 430" />
        <path d="M-20 470C160 410 320 520 520 450C720 380 820 380 980 480" />
      </g>
      <g fill="var(--map-park)" stroke="var(--map-park-stroke)" strokeWidth="1.5">
        <path d="M90 230C150 180 300 190 340 250C380 310 300 380 210 370C120 360 40 290 90 230Z" />
        <path d="M600 300C660 250 820 260 850 330C880 400 780 450 690 430C610 410 550 350 600 300Z" />
      </g>
      <path
        d="M430 -10C460 90 400 170 470 260C540 350 480 450 520 570"
        stroke="var(--map-water-stroke)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <ellipse
        cx="700"
        cy="140"
        rx="70"
        ry="38"
        fill="var(--map-water)"
        stroke="var(--map-water-stroke)"
        strokeWidth="1.5"
      />
      <path d="M0 330L960 260" stroke="var(--map-road)" strokeWidth="14" />
      <path d="M260 0L300 560" stroke="var(--map-road)" strokeWidth="10" />
      <path
        d="M120 300C200 260 260 320 330 290C400 260 520 250 640 330C760 410 780 380 860 350"
        stroke="var(--map-trail)"
        strokeWidth="2"
        strokeDasharray="6 6"
      />
      <g>
        <circle cx="900" cy="500" r="30" stroke="var(--ink)" strokeWidth="1.2" />
        <path d="M900 470L906 500L900 530L894 500Z" fill="var(--ink)" />
      </g>
    </svg>
  );
}

export function MapPin({
  tone = "box",
  selected = false,
}: {
  tone?: "box" | "found";
  selected?: boolean;
}) {
  const fill = selected ? "var(--ink)" : tone === "found" ? "var(--success)" : "var(--brand)";
  return (
    <svg
      width={selected ? 44 : 36}
      height={selected ? 56 : 46}
      viewBox="0 0 36 46"
      fill="none"
      aria-hidden
    >
      <path
        d="M18 2.25c3.91 0 7.66 1.55 10.43 4.32A14.75 14.75 0 0 1 32.75 17c0 2.48-.91 5.4-2.38 8.48-1.46 3.05-3.41 6.14-5.39 8.92a105 105 0 0 1-5.43 6.96c-.61.72-1.14 1.32-1.55 1.78-.41-.46-.94-1.06-1.55-1.78a105 105 0 0 1-5.43-6.96c-1.98-2.78-3.93-5.87-5.39-8.92C4.16 22.4 3.25 19.48 3.25 17c0-3.91 1.55-7.66 4.32-10.43A14.75 14.75 0 0 1 18 2.25Z"
        fill={fill}
        stroke="var(--pin-stroke)"
        strokeWidth="2.5"
      />
      <circle cx="18" cy="17" r="6" fill="var(--pin-stroke)" />
    </svg>
  );
}
