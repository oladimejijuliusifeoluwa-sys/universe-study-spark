import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { deleteAccount as deleteAccountCall, getMe, saveProfile as saveProfileCall } from "./api.gen";
import { toProfile } from "./store";
import { signOut as signOutCall, useSession as useAuthSession } from "./supabase-auth";
import type { Profile } from "./types";

type ProfileFields = Pick<Profile, "name" | "school" | "faculty" | "level">;

interface Account {
  /** loading: finding out; signedOut: no account on this phone; setup: signed in, no profile yet; ready. */
  status: "loading" | "signedOut" | "setup" | "ready" | "failed";
  email: string | null;
  profile: Profile | null;
  saveProfile: (fields: ProfileFields) => Promise<void>;
  refresh: () => void;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AccountContext = createContext<Account | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { session, loading } = useAuthSession();
  const userId = session?.user.id ?? null;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setLoadedFor(null);
      setFailed(false);
      return;
    }
    let live = true;
    setFailed(false);
    getMe().then(
      (me) => {
        if (!live) return;
        setProfile(me.profile ? toProfile(me.profile) : null);
        setLoadedFor(userId);
      },
      () => {
        if (live) setFailed(true);
      },
    );
    return () => {
      live = false;
    };
  }, [userId, turn]);

  const refresh = useCallback(() => setTurn((t) => t + 1), []);

  const value = useMemo<Account>(() => {
    const status: Account["status"] = loading
      ? "loading"
      : !userId
        ? "signedOut"
        : failed && loadedFor !== userId
          ? "failed"
          : loadedFor !== userId
            ? "loading"
            : profile
              ? "ready"
              : "setup";
    return {
      status,
      email: session?.user.email ?? null,
      profile,
      refresh,
      saveProfile: async (fields) => {
        setProfile(toProfile(await saveProfileCall(fields)));
      },
      signOut: signOutCall,
      deleteAccount: async () => {
        await deleteAccountCall();
        await signOutCall();
      },
    };
  }, [loading, userId, failed, loadedFor, profile, refresh, session?.user.email]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): Account {
  const a = useContext(AccountContext);
  if (!a) throw new Error("useAccount outside SessionProvider");
  return a;
}

/** For screens shown only to a signed-in student with a finished profile. */
export function useSession(): Account & { profile: Profile } {
  const a = useAccount();
  if (!a.profile) throw new Error("useSession before the profile is ready");
  return a as Account & { profile: Profile };
}
