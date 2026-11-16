import { config } from "dotenv";
config({ path: ".env.local" }); // Loads environment variables from .env.local

import { createInstructorAccount } from "@/app/actions/index";

//node --env-file=.env.local --import tsx scripts/create-test-instructor.ts

async function run() {
  console.log("Creating test instructor account...");

  const testInput = {
    name: "Dr. Ekndr",
    email: `ekndr@eagles.com`,
    password: "TestPassword123!",
  };

  try {
    const result = await createInstructorAccount(testInput);

    if (result.success) {
      console.log("✅ Instructor created successfully!");
      console.log(result.instructor);
    } else {
      console.error("❌ Failed to create instructor:", result.message);
    }
  } catch (error) {
    console.error("⚠️ An unexpected error occurred:", error);
  } finally {
    process.exit(0);
  }
}

run();