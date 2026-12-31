"use client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/misc";
import { actions, useProgress } from "@/lib/store/progress";

/** Local-only profile. Replace submit with supabase.auth when accounts land. */
export function SignInForm() {
  const router = useRouter();
  const { user } = useProgress();
  return (
    <div className="mx-auto max-w-sm px-5 py-16">
      {user ? (
        <>
          <h1 className="text-2xl font-semibold">Signed in as {user.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
          <Button variant="outline" className="mt-6" onClick={() => actions.signIn(null)}>Sign out</Button>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-semibold">Sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">Accounts aren&apos;t live yet. This saves a name on this device only, with no password.</p>
          <form className="mt-6 space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            actions.signIn({ name: String(f.get("name")).trim(), email: String(f.get("email")) });
            router.push("/dashboard");
          }}>
            <label className="block text-sm font-medium">Name<input name="name" required pattern=".*\S.*" autoComplete="given-name" className={`${inputClass} mt-1.5`} /></label>
            <label className="block text-sm font-medium">Email<input name="email" type="email" required autoComplete="email" className={`${inputClass} mt-1.5`} /></label>
            <Button type="submit" className="w-full">Continue</Button>
          </form>
        </>
      )}
    </div>
  );
}
