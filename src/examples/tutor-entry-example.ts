/**
 * Simple Entry Point Example
 * 
 * This demonstrates the basic usage pattern:
 * 1. Create initial student profile
 * 2. Call handleTutorTurn with user input
 * 3. Update student profile from result
 * 4. Display response
 */

import { handleTutorTurnWithProfile } from "../controllers/tutor-controller";
import { createInitialStudentProfile } from "../mastra/memory/student-profile";

// Initialize student profile
let studentProfile = createInitialStudentProfile(9, "linear-equations");

async function run() {
  const userInput = "Solve 2x + 3 = 7";

  const result = await handleTutorTurnWithProfile({
    userInput,
    studentProfile,
  });

  // Update student profile with the result
  studentProfile = result.studentProfile;

  console.log(result.response);
}

run();
