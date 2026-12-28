/** Lets the menu keep working on a machine that has no Clerk keys yet. */
export const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
