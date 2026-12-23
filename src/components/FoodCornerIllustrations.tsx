export function EmptyCartIllustration({ className = 'w-40 h-32' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 150" className={className} aria-hidden="true">
      <ellipse cx="100" cy="126" rx="68" ry="12" fill="#EAE0D3" />
      <path
        d="M36 96 C36 116 64 128 100 128 C136 128 164 116 164 96 L160 88 L40 88 Z"
        fill="#FFFFFF"
        stroke="#D4C2AE"
        strokeWidth="2.5"
      />
      <ellipse cx="100" cy="88" rx="60" ry="15" fill="#FDF8F0" stroke="#D4C2AE" strokeWidth="2.5" />
      <ellipse cx="100" cy="87" rx="44" ry="9" fill="#F2E6D6" />
      <path
        d="M72 60 C72 48 80 42 84 36 C86 33 88 28 84 24"
        fill="none"
        stroke="#C85F1E"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="3 5"
        opacity="0.55"
      />
      <path
        d="M100 54 C100 42 108 36 112 30 C114 27 116 22 112 18"
        fill="none"
        stroke="#E6A23C"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="3 5"
        opacity="0.7"
      />
      <path
        d="M128 60 C128 48 134 44 136 38"
        fill="none"
        stroke="#C85F1E"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="3 5"
        opacity="0.45"
      />
      <circle cx="64" cy="48" r="4" fill="#E6A23C" opacity="0.65" />
      <circle cx="144" cy="54" r="3.5" fill="#C85F1E" opacity="0.55" />
      <path d="M44 58 l5 -5 l5 5 l-5 5 z" fill="#E6A23C" opacity="0.65" />
      <path d="M150 32 l4 -4 l4 4 l-4 4 z" fill="#C85F1E" opacity="0.5" />
    </svg>
  );
}

export function CarnivalBuntingDivider({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 28"
      className={`w-full h-7 ${className}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 4 Q120 18 240 4 T480 4"
        fill="none"
        stroke="#D4C2AE"
        strokeWidth="1.5"
      />
      <polygon points="34,7 54,10 42,24" fill="#E6A23C" opacity="0.72" />
      <polygon points="78,10 98,11 86,25" fill="#C85F1E" opacity="0.7" />
      <polygon points="122,11 142,10 132,24" fill="#2B1810" opacity="0.55" />
      <polygon points="168,9 188,7 180,22" fill="#E6A23C" opacity="0.68" />
      <polygon points="292,7 312,9 300,22" fill="#C85F1E" opacity="0.68" />
      <polygon points="338,10 358,11 348,25" fill="#E6A23C" opacity="0.74" />
      <polygon points="384,11 404,10 394,24" fill="#2B1810" opacity="0.55" />
      <polygon points="428,9 448,6 440,22" fill="#C85F1E" opacity="0.72" />
    </svg>
  );
}
