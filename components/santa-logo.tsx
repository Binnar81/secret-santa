export function SantaLogo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_4px_14px_rgba(225,29,72,0.35)]"
    >
      <defs>
        <linearGradient id="ssLogoBg" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e1b2e" />
          <stop offset="100%" stopColor="#09090f" />
        </linearGradient>
        <linearGradient id="ssLogoHat" x1="16" y1="14" x2="46" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff4d6d" />
          <stop offset="100%" stopColor="#be123c" />
        </linearGradient>
        <linearGradient id="ssLogoGold" x1="42" y1="10" x2="54" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#ssLogoBg)" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="2" />
      <path d="M16 42C18 27 28 16 40 16C45 16 48 19 47 24C43 24 41 26 42 30L46 42H16Z" fill="url(#ssLogoHat)" />
      <rect x="13" y="39" width="36" height="10" rx="5" fill="#f8fafc" />
      <circle cx="48" cy="24" r="5" fill="#f8fafc" />
      <path d="M21 15L22.6 19.4L27 21L22.6 22.6L21 27L19.4 22.6L15 21L19.4 19.4L21 15Z" fill="url(#ssLogoGold)" />
    </svg>
  );
}
