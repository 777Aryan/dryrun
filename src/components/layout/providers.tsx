"use client";
import { Check, Lock } from "lucide-react";
import { ThemeProvider } from "next-themes";
import { createContext, useContext, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const Upgrade = createContext<(what?: string) => void>(() => {});
export const useUpgrade = () => useContext(Upgrade);

export const premiumFeatures = ["Every module in every course", "Advanced quizzes", "Additional interview answers", "More coding exercises"];

export function Providers({ children }: { children: React.ReactNode }) {
  const [what, setWhat] = useState<string | null>(null);
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      <Upgrade.Provider value={(w) => setWhat(w ?? "Premium content")}>
        {children}
        <Dialog open={what !== null} onOpenChange={(o) => !o && setWhat(null)}>
          <DialogContent>
            <Lock className="size-5 text-accent-ink" aria-hidden />
            <DialogTitle className="mt-3 text-xl font-semibold tracking-tight">Premium is coming soon</DialogTitle>
            <DialogDescription className="mt-1 text-sm text-muted-foreground">{what} is part of Premium.</DialogDescription>
            <ul className="mt-5 space-y-2.5 text-sm">
              {premiumFeatures.map((f) => <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-4 text-accent-ink" aria-hidden />{f}</li>)}
            </ul>
            <DialogClose asChild><Button variant="ghost" className="mt-1 w-full">Close</Button></DialogClose>
          </DialogContent>
        </Dialog>
      </Upgrade.Provider>
    </ThemeProvider>
  );
}
