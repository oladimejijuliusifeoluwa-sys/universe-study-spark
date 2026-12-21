import { queryOptions, useQuery } from "@tanstack/react-query";

import { api, type Profile } from "@/lib/web-api";

export const meQuery = queryOptions({ queryKey: ["me"], queryFn: api.me, staleTime: 60_000 });

/** The signed-in student's profile, for pages shown only after it exists. */
export function useProfile(): Profile {
  const { data } = useQuery(meQuery);
  if (!data?.profile) throw new Error("useProfile before the profile is ready");
  return data.profile;
}
