import { createContext, type ReactNode, useContext, useMemo, useState } from "react";

import type { Profile } from "./types";

interface Session {
  profile: Profile;
  saveProfile: (fields: Pick<Profile, "name" | "school" | "faculty" | "level">) => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

const sampleProfile: Profile = {
  id: "me",
  name: "Tolu Adebayo",
  school: "FUTA",
  faculty: "Health Sciences",
  level: 100,
  avatar_url: null,
  total_score: 86,
};

export function SessionProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(sampleProfile);
  const value = useMemo<Session>(
    () => ({
      profile,
      saveProfile: async (fields) => setProfile((p) => ({ ...p, ...fields })),
    }),
    [profile],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const s = useContext(SessionContext);
  if (!s) throw new Error("useSession outside SessionProvider");
  return s;
}
