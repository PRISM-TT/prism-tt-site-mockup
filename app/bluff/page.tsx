import type { Metadata } from "next";
import { GameDetail } from "@/components/game-detail";

export const metadata: Metadata = {
  title: "Bluff · Triad Tactics: AI Game Arena",
  description:
    "Round 01 — Bluff. Lorem ipsum placeholder for model constraints, harness setup, and evaluation.",
};

const CONTEST = [
  {
    title: "Overview",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  },
  {
    title: "Evaluation",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed ut perspiciatis unde omnis iste natus error sit voluptatem.",
  },
  {
    title: "Scoring",
    body: "Lorem ipsum dolor sit amet. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.",
  },
] as const;

const BUILD = [
  {
    term: "Model class",
    body: "Lorem ipsum dolor sit amet — ML models only. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
  },
  {
    term: "Harness + setup",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit.",
  },
  {
    term: "Input / output",
    body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Organizer-defined APIs and output format will replace this placeholder before the event window.",
  },
] as const;

const DISQUALIFIERS = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  "Lorem ipsum dolor sit amet — sed do eiusmod tempor incididunt.",
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
] as const;

export default function BluffPage() {
  return (
    <GameDetail
      number="01"
      name="Bluff"
      tag="ML MODELS ONLY"
      weight="25% — PROPOSED"
      lede="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt — a machine-learning model plays Bluff against rival submissions."
      contest={CONTEST}
      build={BUILD}
      disqualifiers={DISQUALIFIERS}
      prev={{ name: "Chess", href: "/chess" }}
      next={{ name: "UNO", href: "/uno" }}
    />
  );
}
