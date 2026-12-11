interface BlossomProps {
  className?: string;
}

/**
 * A soft five-petal blossom used as a quiet pink accent. Decorative only.
 */
export function PinkBlossom({ className = "" }: BlossomProps) {
  return (
    <svg
      className={`pink-blossom ${className}`}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.55">
        {[0, 60, 120, 180, 240, 300].map((rotation) => (
          <ellipse
            key={rotation}
            cx="60"
            cy="33"
            rx="14"
            ry="24"
            fill="currentColor"
            fillOpacity="0.25"
            transform={`rotate(${rotation} 60 60)`}
          />
        ))}
      </g>
      <circle cx="60" cy="60" r="10" fill="#e9c493" fillOpacity="0.96" />
      <circle cx="57" cy="57" r="3" fill="#fff9eb" fillOpacity="0.7" />
      <path
        d="M60 86c-2 8 2 17 10 25"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.38"
        strokeLinecap="round"
      />
      <path
        d="M68 105c7-7 15-7 19-5-2 7-8 13-15 12"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.35"
        strokeLinejoin="round"
      />
    </svg>
  );
}
