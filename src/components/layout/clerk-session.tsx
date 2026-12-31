"use client";
import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";
import { ActiveProfile, selectClerkProfile, startSync } from "@/lib/store/progress";
export function ClerkSession({ children }: { children: React.ReactNode }) {
  useEffect(startSync, []);
  const { user, isLoaded } = useUser();
  useEffect(() => {
    if (isLoaded)
      selectClerkProfile(
        user
          ? {
              id: user.id,
              name: user.fullName || user.username || user.primaryEmailAddress?.emailAddress.split("@")[0] || "Account",
              email: user.primaryEmailAddress?.emailAddress ?? "",
            }
          : null,
      );
  }, [isLoaded, user]);
  return (
    <ActiveProfile.Provider value={isLoaded ? "dryrun:clerk:" + (user?.id ?? "guest") : null}>
      {children}
    </ActiveProfile.Provider>
  );
}
