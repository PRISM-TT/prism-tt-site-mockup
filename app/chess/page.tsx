import type { Metadata } from "next";
import { GameDetail } from "@/components/game-detail";

export const metadata: Metadata = {
  title: "Chess · Triad Tactics: AI Game Arena",
  description:
    "Round 03 — Chess. Lorem ipsum placeholder for approved-model constraints, harness setup, and tournament evaluation.",
};

const CONTEST = [
  {
    title: "Overview",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  },
  {
    title: "Evaluation",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Tournament-style ranking replaces this placeholder before the event window.",
  },
  {
    title: "Scoring",
    body: "Lorem ipsum dolor sit amet. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.",
  },
] as const;

const BUILD = [
  {
    term: "Model class",
    body: "Lorem ipsum dolor sit amet — organizer-approved language models only, list TBA. Duis aute irure dolor in reprehenderit in voluptate velit.",
  },
  {
    term: "Harness + setup",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit.",
  },
  {
    term: "Input / output",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. The system must rely on the fine-tuned language model for move generation — full boundary text TBA.",
  },
] as const;

const DISQUALIFIERS = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  "Lorem ipsum dolor sit amet — sed do eiusmod tempor incididunt.",
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
] as const;

export default function ChessPage() {
  return (
    <GameDetail
      number="03"
      name="Chess"
      tag="APPROVED LLM ONLY"
      weight="50% — PROPOSED"
      lede="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt — a fine-tuned approved language model plays Chess."
      contest={CONTEST}
      build={BUILD}
      disqualifiers={DISQUALIFIERS}
      prev={{ name: "UNO", href: "/uno" }}
      next={{ name: "Bluff", href: "/bluff" }}
    />
  );
}
