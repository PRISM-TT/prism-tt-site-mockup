import { ArenaCardFace } from "@/components/arena-card-face";
import { games, type GameId } from "@/lib/games";

/** Code-native playing pieces: the three model-vs-model arenas in one visual. */
export function ArenaArt({
  compact = false,
  activeGame = null,
  onSelect,
}: {
  compact?: boolean;
  activeGame?: GameId | null;
  onSelect?: (game: GameId, element: SVGGElement) => void;
}) {
  const cardProps = (game: GameId) => onSelect ? {
    role: "button",
    tabIndex: 0,
    "aria-label": `Explore ${games[game].name}`,
    "aria-haspopup": "dialog" as const,
    "data-arena-card": game,
    className: "arena-card-trigger",
    style: { opacity: activeGame === game ? 0 : 1 },
    onClick: (event: React.MouseEvent<SVGGElement>) => onSelect(game, event.currentTarget),
    onKeyDown: (event: React.KeyboardEvent<SVGGElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onSelect(game, event.currentTarget);
      }
    },
  } : {};

  // Hover motion must never move the geometry used for pointer hit testing.
  const hitArea = onSelect ? (
    <path
      data-arena-hit-area
      d="M0 14 14 0h180l16 16v270l-14 14H16L0 284Z"
      fill="transparent"
      pointerEvents="all"
      aria-hidden="true"
    />
  ) : null;

  return (
    <svg
      viewBox="0 0 560 520"
      fill="none"
      className={compact ? "arena-art compact" : "arena-art"}
      aria-hidden={onSelect ? undefined : true}
      aria-label={onSelect ? "Choose a game to explore" : undefined}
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
      <g transform="translate(72 135) rotate(-19 105 150)" {...cardProps("bluff")}>
        <g className="art-card art-bluff">
          <g className="arena-card-hover">
            <ArenaCardFace game="bluff" />
          </g>
        </g>
        {hitArea}
      </g>
      <g transform="translate(303 143) rotate(15 105 150)" {...cardProps("chess")}>
        <g className="art-card art-chess">
          <g className="arena-card-hover">
            <ArenaCardFace game="chess" />
          </g>
        </g>
        {hitArea}
      </g>
      <g transform="translate(174 76) rotate(-3 105 150)" {...cardProps("uno")}>
        <g className="art-card art-uno">
          <g className="arena-card-hover">
            <ArenaCardFace game="uno" />
          </g>
        </g>
        {hitArea}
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
