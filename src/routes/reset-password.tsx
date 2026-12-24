import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password | UniVerse" },
      { name: "description", content: "Choose a new password for your UniVerse account." },
      { property: "og:title", content: "Set a new password | UniVerse" },
      { property: "og:description", content: "Choose a new password for your UniVerse account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // The link in the email signs this page in for one job only: choosing a new password.
    if (window.location.hash.includes("type=recovery")) setReady(true);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { error: failure } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (failure) {
      setError("We could not save that password. Use at least 8 characters, or ask for a new reset email.");
      return;
    }
    await supabase.auth.signOut();
    setDone(true);
  };

  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {done ? (
          <div className="text-center">
            <h1 className="text-foreground text-3xl font-bold">Password changed</h1>
            <p className="text-muted-foreground mt-3 text-lg">Log in here or in the UniVerse app with your new password.</p>
            <Button asChild size="big" className="mt-6">
              <Link to="/auth" search={{ mode: "login" }}>
                Log in
              </Link>
            </Button>
          </div>
        ) : ready ? (
          <form onSubmit={submit} className="space-y-4">
            <h1 className="text-foreground text-3xl font-bold">Set a new password</h1>
            <label className="text-foreground block text-base font-medium" htmlFor="new-password">
              New password
            </label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 text-base"
            />
            {error ? <p className="text-destructive text-sm">{error}</p> : null}
            <Button type="submit" disabled={busy} className="h-12 w-full text-base">
              {busy ? "Saving..." : "Save password"}
            </Button>
          </form>
        ) : (
          <div className="text-center">
            <h1 className="text-foreground text-2xl font-bold">Open this page from your email</h1>
            <p className="text-muted-foreground mt-3">
              Tap the reset link we emailed you. If it has expired, ask for a new one from the log in page.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
