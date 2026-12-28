import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { clerkEnabled } from "../lib/clerk-enabled";

export function AccountButton() {
  if (!clerkEnabled) return <span className="self-center text-muted">Sign-in not set up</span>;
  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal" withSignUp>
          <button type="button" className="rounded-full border border-gold px-4 py-1.5 text-gold-light hover:bg-card">Sign in</button>
        </SignInButton>
      </Show>
      <Show when="signed-in"><UserButton /></Show>
    </>
  );
}
