/**
 * seed.js — Populate the database with demo chat history.
 * Run once with:  node seed.js
 */

import { initDB, saveMessage, getHistory } from "./db.js";

const demoData = [
  {
    userInput: "What is this document about?",
    aiResponse:
      "This document is a research paper titled 'Advances in Renewable Energy Storage Systems'. It provides an overview of current battery technologies, with a focus on lithium-ion and solid-state batteries, their efficiency benchmarks, cost trends, and projected adoption timelines through 2035.",
  },
  {
    userInput: "What are the key findings mentioned in the paper?",
    aiResponse:
      "The paper highlights three major findings:\n\n1. **Solid-state batteries** are projected to achieve energy densities of 500 Wh/kg by 2030, nearly double that of current lithium-ion cells.\n2. **Cost reduction**: Battery pack prices have fallen 89% over the last decade and are expected to drop below $60/kWh by 2030.\n3. **Grid-scale storage** adoption is accelerating, with installed capacity expected to grow 15x between 2023 and 2035 driven by solar and wind integration.",
  },
  {
    userInput: "Summarize the conclusion in 2-3 sentences.",
    aiResponse:
      "The paper concludes that renewable energy storage is at a critical inflection point, with technological maturity and cost curves aligning to enable mass market adoption within this decade. Solid-state and next-generation chemistries will be pivotal for both EV and grid applications. The authors recommend sustained R&D investment and supportive policy frameworks to accelerate commercialization.",
  },
  {
    userInput: "Who are the authors of this document?",
    aiResponse:
      "The document lists three authors: Dr. Aisha Müller (Technical University of Berlin), Prof. Rajiv Subramaniam (IIT Bombay), and Dr. Sarah Chen (MIT Energy Initiative). The research was funded in part by the European Innovation Council and the US Department of Energy.",
  },
  {
    userInput: "What year was this research published?",
    aiResponse:
      "The research was published in March 2024 in the *Journal of Sustainable Energy Technologies*, Volume 12, Issue 3.",
  },
];

async function seed() {
  console.log("Connecting to database and initializing schema...");
  await initDB();

  const existing = await getHistory();
  if (existing.length > 0) {
    console.log(
      `Database already has ${existing.length} record(s). Skipping seed to avoid duplicates.`
    );
    console.log("To re-seed, run: DELETE FROM chat_history; then run this script again.");
    process.exit(0);
  }

  console.log("Inserting demo data...");
  for (const entry of demoData) {
    await saveMessage(entry.userInput, entry.aiResponse);
    console.log(`  ✔ Saved: "${entry.userInput.slice(0, 50)}..."`);
  }

  console.log(`\nDone! ${demoData.length} demo entries inserted.`);
  console.log("Start the app with: node index.js");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
