import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { PageTitle, quietLink } from "@/components/app/parts";
import { ProfileForm } from "@/components/app/ProfileForm";
import { Button } from "@/components/ui/button";
import { meQuery, useProfile } from "@/hooks/use-profile";
import { useSignOut } from "@/hooks/use-sign-out";
import { pageHead } from "@/lib/format";
import { api } from "@/lib/web-api";
import { asFaculty, asLevel } from "@/lib/web-queries";

export const Route = createFileRoute("/_authenticated/edit-profile")({
  head: () => pageHead("Edit profile", "Change your name, school, faculty and level, log out or delete your account."),
  component: EditProfilePage,
});

function EditProfilePage() {
  const profile = useProfile();
  const { email } = Route.useRouteContext();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const signOut = useSignOut();
  const [confirming, setConfirming] = useState(false);

  const save = useMutation({
    mutationFn: api.saveProfile,
    onSuccess: async (saved) => {
      queryClient.setQueryData(meQuery.queryKey, { profile: saved });
      // School, faculty and level decide what every list shows.
      void queryClient.invalidateQueries();
      await navigate({ to: "/profile" });
    },
  });
  const remove = useMutation({ mutationFn: api.deleteAccount, onSuccess: () => signOut() });

  const faculty = asFaculty(profile.faculty);
  const level = asLevel(profile.level);

  return (
    <>
      <PageTitle>Edit profile</PageTitle>
      <ProfileForm
        initial={{ name: profile.name, school: profile.school, ...(faculty ? { faculty } : {}), ...(level ? { level } : {}) }}
        submitLabel="Save"
        busy={save.isPending}
        error={save.isError ? "We could not save your profile. Please try again." : null}
        onSubmit={(fields) => save.mutate(fields)}
      />
      <div className="space-y-3 pt-12">
        {email ? <p className="text-muted-foreground text-[15px]">Signed in as {email}</p> : null}
        <Button variant="quiet" size="big" className="w-full" onClick={() => void signOut()}>
          Log out
        </Button>
        <Link to="/privacy" className={`${quietLink} flex min-h-11 items-center text-[17px]`}>
          Privacy policy
        </Link>
        {confirming ? (
          <div className="bg-card space-y-3 rounded-3xl p-4">
            <p className="text-foreground text-[17px] leading-6">
              This deletes your profile, uploads, scores, posts and comments for good. It cannot be undone.
            </p>
            {remove.isError ? <p className="text-destructive text-[17px]">We could not delete your account. Please try again.</p> : null}
            <Button variant="destructive" size="big" className="w-full" disabled={remove.isPending} onClick={() => remove.mutate()}>
              {remove.isPending ? "Deleting..." : "Yes, delete my account"}
            </Button>
            <Button variant="quiet" size="big" className="w-full" disabled={remove.isPending} onClick={() => setConfirming(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="text-destructive min-h-11 cursor-pointer text-[17px] font-semibold">
            Delete account
          </button>
        )}
      </div>
    </>
  );
}
