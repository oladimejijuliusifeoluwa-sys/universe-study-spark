import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import { BookOpen, Home, MessagesSquare, Upload, User } from "lucide-react";

import { LoadFailed, SkeletonRows, Wordmark } from "@/components/app/parts";
import { ProfileForm } from "@/components/app/ProfileForm";
import { meQuery } from "@/hooks/use-profile";
import { useSignOut } from "@/hooks/use-sign-out";
import { supabase } from "@/integrations/supabase/client";
import { api } from "@/lib/web-api";

// Everything a student sees after logging in. The session lives in the browser, so these pages render there.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    return { email: data.user.email ?? null };
  },
  component: Shell,
});

const nav = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/courses", label: "Courses", icon: BookOpen },
  { to: "/upload", label: "Upload", icon: Upload },
  { to: "/social", label: "Social", icon: MessagesSquare },
  { to: "/profile", label: "Profile", icon: User },
] as const;

function Setup() {
  const queryClient = useQueryClient();
  const { email } = Route.useRouteContext();
  const signOut = useSignOut();
  const save = useMutation({
    mutationFn: api.saveProfile,
    onSuccess: (profile) => queryClient.setQueryData(meQuery.queryKey, { profile }),
  });
  return (
    <main className="mx-auto w-full max-w-lg px-5 py-10">
      <Wordmark />
      <h1 className="font-display text-foreground pt-6 text-[34px] leading-[1.15] font-extrabold">Tell us about you</h1>
      <p className="text-muted-foreground pt-2 text-[17px] leading-6">We use this to show your courses and students in your school.</p>
      <ProfileForm
        initial={{}}
        submitLabel="Continue"
        busy={save.isPending}
        error={save.isError ? "We could not save your profile. Please try again." : null}
        onSubmit={(fields) => save.mutate(fields)}
      />
      <button type="button" onClick={() => void signOut()} className="text-muted-foreground mx-auto mt-4 block min-h-11 cursor-pointer text-[15px]">
        Log out{email ? ` of ${email}` : ""}
      </button>
    </main>
  );
}

function Shell() {
  const me = useQuery(meQuery);

  if (me.isPending) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-10">
        <SkeletonRows count={6} />
      </main>
    );
  }
  if (me.isError) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-10">
        <LoadFailed what="your account" onRetry={() => void me.refetch()} />
      </main>
    );
  }
  if (!me.data.profile) return <Setup />;

  return (
    <div className="bg-background min-h-screen">
      <header className="border-border bg-background/95 sticky top-0 z-20 border-b backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-6 px-5">
          <Link to="/home" aria-label="UniVerse home">
            <Wordmark />
          </Link>
          <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
            {nav.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="text-muted-foreground hover:bg-secondary rounded-full px-4 py-2 text-[15px] font-semibold transition-colors"
                activeProps={{ className: "bg-secondary text-primary-deep" }}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-5 pb-28 md:pb-16">
        <Outlet />
      </main>
      <nav aria-label="Main" className="border-border bg-background fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t md:hidden">
        {nav.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="text-muted-foreground flex min-h-16 flex-col items-center justify-center gap-1 text-[12px] font-semibold"
            activeProps={{ className: "text-primary-deep" }}
          >
            <Icon className="size-6" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
