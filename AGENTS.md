<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- The phone app lives in `expo/`; the web app at the root is only its backend plus the pages emails link to. Why: installed phone builds call the backend for months, so screens and server stay separate.
- Phone screens read and write data only through `expo/lib/store.ts`, which wraps the generated operations in `expo/lib/api.gen.ts`; operations are declared under `src/routes/api/public/`. Why: one typed contract the compatibility check can see.
- Scores, CBT answers and the leaderboard total are written only by server code (`record_cbt_attempt`); the phone never receives correct answers before a test is submitted. Why: students must not be able to set their own score.
- CBT rules (question count, difficulty mix, answer spread, pass mark) live as pure functions in `src/lib/cbt.ts` with tests in `src/test/cbt.test.ts`. Why: they are the owner's rules and must stay testable without the AI.
- AI calls go through `src/lib/ai.server.ts` with the Lovable AI Gateway SDK, loaded inside handlers. Why: prompts and the key stay on the server.
- Students can read only their own profile, comments and PDF files directly; other students' names, comments and PDF links are read in server operations through `serverDb()` in `src/lib/universe-data.ts`, returning only what the screen shows. Why: signed-in accounts must not be able to dump everyone's data from the database or file store.
