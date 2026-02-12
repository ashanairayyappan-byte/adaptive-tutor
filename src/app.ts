/**
 * Application Entry Point for Tutor System
 * 
 * This entry point provides a deterministic learning flow with:
 * - Curriculum progression
 * - State mutation
 * - Multi-step orchestration
 * 
 * Instead of calling Mastra directly, this orchestrates:
 * 1. Receives user input
 * 2. Loads student state
 * 3. Calls tutorController
 * 4. Persists updated state
 * 5. Returns response
 */

import "dotenv/config";
import readline from 'readline';
import { handleTutorTurnWithProfile } from "./controllers/tutor-controller";
import { createInitialStudentProfile } from "./mastra/memory/student-profile";

// Initialize student profile
let studentProfile = createInitialStudentProfile(9, "linear-equations");

/**
 * Process a single tutor interaction
 */
async function processInteraction(userInput: string) {
  console.log(`\n📚 Student Question: ${userInput}`);
  console.log(`📊 Current Topic: ${studentProfile.currentTopicId || "None"}`);
  console.log(`🎯 Grade Level: ${studentProfile.gradeLevel}`);
  console.log(`💪 Confidence: ${studentProfile.confidenceLevel}\n`);

  const result = await handleTutorTurnWithProfile({
    userInput,
    studentProfile,
  });

  // Update student profile with the result
  studentProfile = result.studentProfile;

  // Display response
  console.log(`🤖 Tutor Response:\n${result.response}\n`);

  // Display progression info if available
  if (result.topicMastered) {
    console.log(`✅ Topic Mastered!`);
  }
  if (result.nextTopicRecommended) {
    console.log(`➡️  Next Recommended Topic: ${result.nextTopicRecommended}`);
  }

  console.log(`\n📈 Updated Progress:`);
  console.log(`   Current Topic: ${studentProfile.currentTopicId || "None"}`);
  console.log(`   Topics Tracked: ${Object.keys(studentProfile.topicProgress).length}`);
  
  if (Object.keys(studentProfile.topicProgress).length > 0) {
    console.log(`   Topic Progress:`);
    Object.entries(studentProfile.topicProgress).forEach(([topicId, progress]) => {
      const successRate = progress.attempts > 0 
        ? ((progress.successes / progress.attempts) * 100).toFixed(1)
        : 0;
      console.log(`     - ${topicId}: ${progress.successes}/${progress.attempts} (${successRate}%)`);
    });
  }

  return result;
}

/**
 * Interactive CLI mode - waits for user input
 */

function createReadlineInterface() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

async function askQuestion(rl: readline.Interface, question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

/**
 * Interactive mode - waits for user input
 */
async function runInteractive() {
  console.log("🎓 Tutor System Application");
  console.log("=" .repeat(50));
  console.log("Type your questions below. Type 'exit' or 'quit' to end the session.\n");

  const rl = createReadlineInterface();

  try {
    while (true) {
      const userInput = await askQuestion(rl, "\n📚 Your question: ");
      
      if (!userInput || userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === 'quit') {
        console.log("\n✅ Session ended. Goodbye!");
        break;
      }

      if (userInput.trim()) {
        await processInteraction(userInput.trim());
      }
    }
  } finally {
    rl.close();
  }
}

/**
 * Main execution function
 */
async function run() {
  // Check if running in interactive mode (default) or demo mode
  const args = process.argv.slice(2);
  const isDemo = args.includes('--demo');

  if (isDemo) {
    // Demo mode with predefined interactions
    console.log("🎓 Tutor System Application (Demo Mode)");
    console.log("=" .repeat(50));

    const interactions = [
      "Solve 2x + 3 = 7",
      "Explain linear equations",
      "What is the solution to x + 5 = 10?",
    ];

    for (const userInput of interactions) {
      await processInteraction(userInput);
      console.log("\n" + "=".repeat(50) + "\n");
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log("✅ Session Complete");
  } else {
    // Interactive mode (default)
    await runInteractive();
  }
}

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  run().catch(console.error);
}

// Export for use in other modules
export { processInteraction, run };
