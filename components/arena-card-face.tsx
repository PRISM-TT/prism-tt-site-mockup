import { useId } from "react";
import { ReverseSymbol } from "@/components/reverse-symbol";
import { games, type GameId } from "@/lib/games";

/** Shared SVG face keeps the hero and the moving card visually identical. */
export function ArenaCardFace({ game, back = false }: { game: GameId; back?: boolean }) {
  const patternId = useId();
  if (back) {
    const color = `var(--${games[game].accent === "pink" ? "prism-accent" : games[game].accent})`;
    return (
      <g>
        <path d="M0 14 14 0h180l16 16v270l-14 14H16L0 284Z" fill="#101116" stroke={color} strokeWidth="1.5" />
        <path d="M12 26V274H198V26Z M24 38V262H186V38Z" stroke={color} strokeOpacity=".3" />
        <path d="M24 76 186 224M24 224 186 76" stroke={color} strokeOpacity=".15" />
        <text x="105" y="48" textAnchor="middle" fill={color} fontFamily="monospace" fontSize="9" letterSpacing="2">TRIAD TACTICS</text>
        <text x="105" y="160" textAnchor="middle" fill={color} fontFamily="var(--font-display)" fontSize="38">{games[game].name.toUpperCase()}</text>
        <path d="M66 183H144" stroke={color} />
        <text x="105" y="206" textAnchor="middle" fill={color} fontFamily="monospace" fontSize="10" letterSpacing="3">{games[game].code} ARENA</text>
        <text x="105" y="252" textAnchor="middle" fill="#92929e" fontFamily="monospace" fontSize="8" letterSpacing="2">BY Chroma</text>
      </g>
    );
  }
  if (game === "bluff") return (
        <g>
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
  );
  if (game === "chess") return (
        <g>
          <defs>
        <pattern
          id={patternId}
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
            fill={`url(#${patternId})`}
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
  );
  if (game === "uno") return (
        <g>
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
          <ReverseSymbol
            x="55"
            y="100"
            width="100"
            height="100"
            color="#00ffff"
          />
          <text
            x="105"
            y="278"
            fill="#00ffff"
            fontFamily="monospace"
            fontSize="9"
            letterSpacing="2"
            textAnchor="middle"
          >
            CHANGE DIRECTION
          </text>
        </g>
  );
  return null;
}
