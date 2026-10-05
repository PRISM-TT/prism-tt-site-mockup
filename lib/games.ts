export const games = {
  uno: {
    name: "UNO",
    symbol: "reverse",
    mode: "Machine learning",
    code: "ML",
    accent: "cyan",
    tagline: "Learn when to change the game.",
    description:
      "Build a machine-learning model that plays UNO against other teams’ models. Train your strategy, test your decisions, and let your model handle the hand.",
    rules: [
      [
        "Machine learning only",
        "Build your own machine-learning model. LLMs and language-model-based agents are not permitted in UNO.",
      ],
      [
        "Built for the arena",
        "Develop your model and harness to work with the organizer-provided game environment. Follow its official game rules, inputs, and output format.",
      ],
      [
        "Model versus model",
        "Your submission plays against other teams’ submissions. No external tools or human intervention are permitted during evaluation.",
      ],
    ],
    next: "bluff",
  },
  bluff: {
    name: "Bluff",
    symbol: "♠",
    mode: "Machine learning",
    code: "ML",
    accent: "pink",
    tagline: "Build a model with a poker face.",
    description:
      "Build a machine-learning model that plays Bluff against rival submissions. Learn from the table, make the call, and keep the competition guessing.",
    rules: [
      [
        "Machine learning only",
        "Build your own machine-learning model. LLMs and language-model-based agents are not permitted in Bluff.",
      ],
      [
        "Built for the arena",
        "Develop your model and harness to work with the organizer-provided game environment. Follow its official game rules, inputs, and output format.",
      ],
      [
        "Model versus model",
        "Your submission plays against other teams’ submissions. No external tools or human intervention are permitted during evaluation.",
      ],
    ],
    next: "chess",
  },
  chess: {
    name: "Chess",
    symbol: "♞",
    mode: "Large language models",
    code: "LLM",
    accent: "violet",
    tagline: "Every generated move matters.",
    description:
      "Fine-tune an approved language model and build a harness for Chess. Your system faces other teams’ models in a tournament, with the language model making the moves.",
    rules: [
      [
        "An approved language model",
        "Use an organizer-approved LLM for move generation. The approved model list will be announced by the organizers.",
      ],
      [
        "Your model makes the moves",
        "Chess engines, search algorithms, external chess algorithms, and rule-based move selection are prohibited. Your system must rely on the fine-tuned language model.",
      ],
      [
        "A self-contained contender",
        "During evaluation, no internet access, external tools, external APIs, search engines, or human intervention are permitted.",
      ],
    ],
    next: "uno",
  },
} as const;
export type GameId = keyof typeof games;
