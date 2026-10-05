/** Code-native playing pieces: the three model-vs-model arenas in one visual. */
export function ArenaArt({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      viewBox="0 0 560 520"
      fill="none"
      className={compact ? "arena-art compact" : "arena-art"}
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="arena-grid"
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path d="M32 0H0V32" stroke="#ffffff" strokeOpacity=".055" />
        </pattern>
        <pattern
          id="arena-check"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <rect width="20" height="20" fill="var(--violet)" fillOpacity=".14" />
          <rect
            x="20"
            y="20"
            width="20"
            height="20"
            fill="var(--violet)"
            fillOpacity=".14"
          />
        </pattern>
      </defs>
      <rect x="20" y="20" width="520" height="470" fill="url(#arena-grid)" />
      <circle
        cx="290"
        cy="265"
        r="198"
        stroke="#ffffff"
        strokeOpacity=".12"
        strokeDasharray="3 9"
      />
      <path
        d="M270 30h40M290 10v40M270 480h40M290 460v40M30 245v40M10 265h40M520 245v40M500 265h40"
        stroke="#ffffff"
        strokeOpacity=".3"
      />
      <g transform="translate(72 135) rotate(-19 105 150)">
        <g className="art-card art-bluff">
          <path
            d="M0 14 14 0h180l16 16v270l-14 14H16L0 284Z"
            fill="#111015"
            stroke="#ff0080"
            strokeWidth="1.5"
          />
          <path
            d="M10 55h190M10 245h190"
            stroke="#ff0080"
            strokeOpacity=".25"
          />
          <text
            x="19"
            y="37"
            fill="#ff0080"
            fontFamily="monospace"
            fontSize="17"
          >
            A
          </text>
          <text
            x="172"
            y="280"
            fill="#ff0080"
            fontFamily="monospace"
            fontSize="17"
          >
            A
          </text>
          <path
            d="M105 91c-17 27-60 42-60 71 0 23 28 37 51 14-1 19-5 27-14 37h46c-9-10-13-18-14-37 23 23 51 9 51-14 0-29-43-44-60-71Z"
            fill="#ff0080"
          />
          <text
            x="105"
            y="235"
            textAnchor="middle"
            fill="#ff0080"
            fontFamily="monospace"
            fontSize="10"
            letterSpacing="3"
          >
            BLUFF / ML
          </text>
        </g>
      </g>
      <g transform="translate(303 143) rotate(15 105 150)">
        <g className="art-card art-chess">
          <path
            d="M0 14 14 0h180l16 16v270l-14 14H16L0 284Z"
            fill="#171020"
            stroke="var(--violet)"
            strokeWidth="1.5"
          />
          <rect
            x="10"
            y="55"
            width="190"
            height="190"
            fill="url(#arena-check)"
          />
          <text
            x="18"
            y="36"
            fill="var(--violet)"
            fontFamily="monospace"
            fontSize="10"
            letterSpacing="2"
          >
            CHESS / LLM
          </text>
          <path
            d="m77 94 20 8 22-7 10 19 21 26-1 25-21 7-14-18-17 16-7 24h54v15H65v-15l11-35 23-31-14 4-18 17-17-16 16-23 11-16Z"
            fill="var(--violet)"
          />
          <path d="m102 122 7 3" stroke="#171020" strokeWidth="4" />
          <path d="M63 218h85v9H63Z" fill="var(--violet)" />
          <text
            x="105"
            y="277"
            textAnchor="middle"
            fill="var(--violet)"
            fontFamily="monospace"
            fontSize="10"
            letterSpacing="2"
          >
            YOUR NEXT MOVE
          </text>
        </g>
      </g>
      <g transform="translate(174 76) rotate(-3 105 150)">
        <g className="art-card art-uno">
          <path
            d="M0 14 14 0h180l16 16v270l-14 14H16L0 284Z"
            fill="#0c191b"
            stroke="#00ffff"
            strokeWidth="1.5"
          />
          <path
            d="M12 48h186M12 253h186"
            stroke="#00ffff"
            strokeOpacity=".25"
          />
          <text
            x="18"
            y="34"
            fill="#00ffff"
            fontFamily="monospace"
            fontSize="12"
            letterSpacing="2"
          >
            UNO / ML
          </text>
          <ellipse
            cx="105"
            cy="150"
            rx="72"
            ry="98"
            transform="rotate(25 105 150)"
            stroke="#00ffff"
            strokeWidth="1.5"
          />
          <path
            d="m73 124-12 55h82l12-55Z"
            fill="#00ffff"
            fillOpacity=".08"
            stroke="#00ffff"
          />
          <text
            x="105"
            y="167"
            fill="#00ffff"
            fontFamily="Arial, sans-serif"
            fontWeight="800"
            fontStyle="italic"
            fontSize="52"
            textAnchor="middle"
          >
            +4
          </text>
          <text
            x="105"
            y="278"
            fill="#00ffff"
            fontFamily="monospace"
            fontSize="9"
            letterSpacing="2"
            textAnchor="middle"
          >
            WILD INTELLIGENCE
          </text>
        </g>
      </g>
      <path
        d="M52 69H25v27M515 69h27v27M25 433v27h27M542 433v27h-27"
        stroke="#ff0080"
        strokeOpacity=".6"
      />
      <text
        x="37"
        y="45"
        fill="#92929e"
        fontFamily="monospace"
        fontSize="9"
        letterSpacing="2"
      >
        MODEL × MODEL
      </text>
      <text
        x="394"
        y="479"
        fill="#92929e"
        fontFamily="monospace"
        fontSize="9"
        letterSpacing="2"
      >
        ARENA / 2026
      </text>
    </svg>
  );
}
