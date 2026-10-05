import { GameDetail } from "@/components/game-detail";
export const metadata = {
  title: "UNO · Triad Tactics",
  description: "UNO model competition at Triad Tactics, TechTatva 2026.",
};
export default function Page() {
  return <GameDetail gameId="uno" />;
}
