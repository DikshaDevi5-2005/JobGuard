import { analyze, createClassifier } from "./analyzer.js";

export function createScorer() {
  const classifier = createClassifier();

  async function analyzeText(input) {
    const result = analyze(input, classifier);
    return { ...result, engine: "js-rules", modelVersion: null };
  }

  async function health() {
    return { up: false };
  }

  return { analyze: analyzeText, health };
}
