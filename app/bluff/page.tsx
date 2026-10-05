import { GameDetail } from "@/components/game-detail";
export const metadata = {
  title: "Bluff · Triad Tactics",
  description: "Bluff model competition at Triad Tactics, TechTatva 2026.",
};
export default function Page() {
  return <GameDetail gameId="bluff" />;
}
