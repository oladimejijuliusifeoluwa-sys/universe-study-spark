import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import { Bubble } from "@/components/app/parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/format";

type Mode = "login" | "signup" | "forgot";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: "login" } => (s["mode"] === "login" ? { mode: "login" } : {}),
  head: () => pageHead("Log in or sign up", "Create your UniVerse account or log in to study your notes with AI and CBT tests."),
  component: AuthPage,
});

function authMessage(error: unknown, mode: Mode): string {
  const text = error instanceof Error ? error.message.toLowerCase() : "";
  if (text.includes("not confirmed")) return "Confirm your email first. Click the link we sent to your email, then log in.";
  if (text.includes("invalid login")) return "That email or password is not correct.";
  if (text.includes("already registered")) return "An account with this email already exists. Log in instead.";
  if (text.includes("password")) return "Choose a stronger password with at least 8 characters.";
  if (text.includes("rate") || text.includes("seconds")) return "Too many tries. Wait a minute and try again.";
  return mode === "login" ? "We could not log you in. Check your network and try again." : "Something went wrong. Check your network and try again.";
}

function AuthPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [mode, setMode] = useState<Mode>(search.mode ?? "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // A student who is already logged in has nothing to do here.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/home", replace: true });
    });
  }, [navigate]);

  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const ready = emailOk && (mode === "forgot" || password.length >= (mode === "signup" ? 8 : 1));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    const address = email.trim().toLowerCase();
    try {
      if (mode === "login") {
        const { error: failure } = await supabase.auth.signInWithPassword({ email: address, password });
        if (failure) throw failure;
        await navigate({ to: "/home", replace: true });
      } else if (mode === "signup") {
        const { data, error: failure } = await supabase.auth.signUp({
          email: address,
          password,
          options: { emailRedirectTo: `${window.location.origin}/confirmed` },
        });
        if (failure) throw failure;
        if (data.session) {
          await navigate({ to: "/home", replace: true });
        } else {
          setNotice(`We sent a link to ${address}. Click it to confirm your email, then come back and log in.`);
          setMode("login");
          setPassword("");
        }
      } else {
        const { error: failure } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${window.location.origin}/reset-password` });
        if (failure) throw failure;
        setNotice(`If ${address} has an account, we sent it a link to set a new password.`);
        setMode("login");
      }
    } catch (failure) {
      setError(authMessage(failure, mode));
    } finally {
      setBusy(false);
    }
  };

  const title = mode === "signup" ? "Create your account" : mode === "login" ? "Welcome back" : "Reset your password";
  const linkClass = "text-primary-deep min-h-11 cursor-pointer text-[17px] font-semibold hover:underline";

  return (
    <main className="bg-background mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
      <Link to="/" aria-label="UniVerse home" className="block">
        <span className="flex items-center gap-2">
          <Bubble letter="A" size={28} />
          <Bubble letter="B" size={28} state="chosen" />
          <Bubble letter="C" size={28} />
          <Bubble letter="D" size={28} />
        </span>
        <span className="font-display text-primary-deep block pt-4 text-[44px] leading-[52px] font-extrabold">UniVerse</span>
      </Link>
      <p className="text-muted-foreground pt-3 text-[17px] leading-6">Upload your notes. Let AI explain them. Test yourself before the exam.</p>

      <h1 className="font-display text-foreground pt-8 pb-3 text-[22px] leading-7 font-bold">{title}</h1>
      <form onSubmit={submit} className="space-y-3">
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email"
          autoComplete="email"
          className="h-14 rounded-2xl text-[17px] md:text-[17px]"
        />
        {mode !== "forgot" ? (
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "signup" ? "Password (at least 8 characters)" : "Password"}
            aria-label="Password"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            className="h-14 rounded-2xl text-[17px] md:text-[17px]"
          />
        ) : null}
        {notice ? <p className="bg-secondary text-foreground rounded-2xl p-4 text-[17px] leading-6">{notice}</p> : null}
        {error ? <p className="text-destructive text-[17px] leading-6">{error}</p> : null}
        <Button type="submit" size="big" className="w-full" disabled={!ready || busy}>
          {busy ? "Please wait..." : mode === "signup" ? "Sign Up" : mode === "login" ? "Log In" : "Send reset link"}
        </Button>
      </form>

      <div className="flex flex-col items-center pt-3">
        <button
          type="button"
          className={linkClass}
          onClick={() => {
            setMode(mode === "signup" ? "login" : "signup");
            setError(null);
          }}
        >
          {mode === "signup" ? "I already have an account" : "Create a new account"}
        </button>
        {mode === "login" ? (
          <button
            type="button"
            className={linkClass}
            onClick={() => {
              setMode("forgot");
              setError(null);
            }}
          >
            Forgot password?
          </button>
        ) : null}
        <Link to="/privacy" className="text-muted-foreground flex min-h-11 items-center text-[15px] hover:underline">
          Privacy policy
        </Link>
      </div>
    </main>
  );
}
