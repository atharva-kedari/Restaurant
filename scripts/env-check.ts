// Reports which settings are missing or look wrong. It never prints a value.
const required = ["MONGODB_URI", "MONGODB_DB", "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];
const problems = required.filter((name) => !process.env[name]).map((name) => `${name} is missing`);
if (process.argv.includes("--production")) {
  if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith("pk_test_")) problems.push("Clerk is using development keys");
}
console.log(problems.length ? problems.join("\n") : "All settings are present");
process.exitCode = problems.length ? 1 : 0;
export {};
