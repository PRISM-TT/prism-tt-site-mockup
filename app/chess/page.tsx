import { GameDetail } from "@/components/game-detail";
export const metadata = {
  title: "Chess · Triad Tactics",
  description: "Chess model competition at Triad Tactics, TechTatva 2026.",
};
export default function Page() {
  return <GameDetail gameId="chess" />;
}
