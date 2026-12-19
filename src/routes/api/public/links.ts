import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/links")({
  server: {
    handlers: apiHandlers(
      // Web pages the app sends people to from an email: nothing private, so no sign-in is needed.
      apiGet({
        name: "getLinks",
        public: true,
        output: z.object({ emailConfirmedUrl: z.string(), resetPasswordUrl: z.string() }),
        handler: async ({ request }) => {
          const site = (process.env["LOVABLE_SITE_URL"] ?? new URL(request.url).origin).replace(/\/+$/, "");
          return { emailConfirmedUrl: `${site}/confirmed`, resetPasswordUrl: `${site}/reset-password` };
        },
      }),
    ),
  },
});
