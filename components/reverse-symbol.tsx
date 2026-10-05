import type { SVGProps } from "react";

/** UNO's two opposing arrows, shared by the hero card and game previews. */
export function ReverseSymbol(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <g transform="rotate(-35 50 50)">
        <path d="M16 42V24H60V10L84 34 60 58V42Z" />
        <path
          d="M16 42V24H60V10L84 34 60 58V42Z"
          transform="rotate(180 50 50)"
        />
      </g>
    </svg>
  );
}
