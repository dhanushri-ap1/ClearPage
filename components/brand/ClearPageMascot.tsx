import React from "react";

interface MascotProps {
  expression?: "happy" | "reading" | "excited" | "thinking" | "celebrating";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function ClearPageMascot({
  expression = "happy",
  size = "md",
  className = "",
}: MascotProps) {
  const sizeMap = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-20 h-20",
    xl: "w-28 h-28",
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${sizeMap[size]} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-sm select-none"
      >
        {/* Soft back shadow */}
        <ellipse cx="50" cy="88" rx="32" ry="7" fill="#E2DAC9" opacity="0.6" />

        {/* Mascot body: Soft leaf/page friendly creature "Pip" */}
        <rect
          x="20"
          y="22"
          width="60"
          height="62"
          rx="26"
          fill="#58CC02"
        />
        {/* Tummy/page belly in warm cream */}
        <path
          d="M32 44C32 37.3726 37.3726 32 44 32H56C62.6274 32 68 37.3726 68 44V68C68 74.6274 62.6274 80 56 80H44C37.3726 80 32 74.6274 32 68V44Z"
          fill="#FCFAF6"
        />

        {/* Little top bookmark sprout */}
        <path
          d="M50 22C50 14 56 10 60 9C60 15 56 19 50 22Z"
          fill="#FFB800"
        />
        <path
          d="M50 22C50 15 44 11 40 10C40 16 44 20 50 22Z"
          fill="#FF6F59"
        />

        {/* Friendly eyes based on expression */}
        {expression === "happy" && (
          <>
            <circle cx="43" cy="48" r="4.5" fill="#1A2B21" />
            <circle cx="57" cy="48" r="4.5" fill="#1A2B21" />
            <circle cx="44.5" cy="46.5" r="1.5" fill="#FFFFFF" />
            <circle cx="58.5" cy="46.5" r="1.5" fill="#FFFFFF" />
            {/* Soft pink cheeks */}
            <circle cx="36" cy="54" r="3.5" fill="#FF8A78" opacity="0.45" />
            <circle cx="64" cy="54" r="3.5" fill="#FF8A78" opacity="0.45" />
            {/* Smile */}
            <path
              d="M45 54C47.5 57 52.5 57 55 54"
              stroke="#1A2B21"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </>
        )}

        {expression === "excited" && (
          <>
            {/* Starry happy curved eyes */}
            <path
              d="M39 47C41 44 45 44 47 47"
              stroke="#1A2B21"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M53 47C55 44 59 44 61 47"
              stroke="#1A2B21"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Cheeks */}
            <circle cx="36" cy="53" r="4" fill="#FF6F59" opacity="0.6" />
            <circle cx="64" cy="53" r="4" fill="#FF6F59" opacity="0.6" />
            {/* Open mouth */}
            <path
              d="M44 53C44 57.5 56 57.5 56 53Z"
              fill="#FF6F59"
              stroke="#1A2B21"
              strokeWidth="1.5"
            />
          </>
        )}

        {expression === "thinking" && (
          <>
            {/* Puzzled curious eyes */}
            <circle cx="43" cy="47" r="4.5" fill="#1A2B21" />
            <circle cx="58" cy="46" r="3.5" fill="#1A2B21" />
            <circle cx="44.5" cy="45.5" r="1.5" fill="#FFFFFF" />
            {/* Eyebrow raised */}
            <path
              d="M40 40C42 39 45 39 47 41"
              stroke="#1A2B21"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Cute inquisitive small mouth */}
            <circle cx="50" cy="56" r="2.5" fill="#1A2B21" />
          </>
        )}

        {expression === "reading" && (
          <>
            {/* Reading glasses */}
            <circle
              cx="43"
              cy="48"
              r="6.5"
              stroke="#1A2B21"
              strokeWidth="2"
              fill="#E6F6FD"
              fillOpacity="0.8"
            />
            <circle
              cx="57"
              cy="48"
              r="6.5"
              stroke="#1A2B21"
              strokeWidth="2"
              fill="#E6F6FD"
              fillOpacity="0.8"
            />
            <path d="M49.5 48H50.5" stroke="#1A2B21" strokeWidth="2.5" />
            <circle cx="43" cy="48" r="2.5" fill="#1A2B21" />
            <circle cx="57" cy="48" r="2.5" fill="#1A2B21" />
            {/* Small focused smile */}
            <path
              d="M47 57C49 58.5 51 58.5 53 57"
              stroke="#1A2B21"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        )}

        {expression === "celebrating" && (
          <>
            <path
              d="M39 46C41 43 45 43 47 46"
              stroke="#1A2B21"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M53 46C55 43 59 43 61 46"
              stroke="#1A2B21"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="36" cy="52" r="4" fill="#FF8A78" opacity="0.6" />
            <circle cx="64" cy="52" r="4" fill="#FF8A78" opacity="0.6" />
            <path
              d="M43 52C43 58 57 58 57 52Z"
              fill="#FF6F59"
              stroke="#1A2B21"
              strokeWidth="2"
            />
            {/* Party confetti dots */}
            <circle cx="20" cy="28" r="2" fill="#FFC837" />
            <circle cx="80" cy="24" r="2.5" fill="#38B6FF" />
            <circle cx="76" cy="38" r="2" fill="#FF6F59" />
          </>
        )}
      </svg>
    </div>
  );
}
