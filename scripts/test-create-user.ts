import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

console.log(
  "DATABASE_URL loaded:",
  Boolean(process.env.DATABASE_URL)
);

async function main() {
  // Import only AFTER environment variables have loaded
  const { createUser } = await import("../app/actions/index");

  const result = await createUser({
    name: "Lakin Awel",
    age: 20,
    email: `lakinlala3@gmail.com`,
    phone: "+251938054751",
    image: "lll",
    year: 1,
    password: "TestPassword123",
  });

  console.dir(result, { depth: null });
}

main().catch(console.error);