"use client";
import { UserButton } from "@clerk/nextjs";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/lib/store/progress";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

export function Header({ clerk = false }: { clerk?: boolean }) {
  const path = usePathname();
  const { user, ready, recent } = useProgress();
  const { resolvedTheme, setTheme } = useTheme();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path; // navigating closes the menu
  const links = [
    { href: "/explore", label: "Explore" },
    { href: "/courses", label: "Courses" },
    { href: "/under-the-hood", label: "Under the Hood" },
    { href: "/stories", label: "Stories" },
  ];
  const signIn =
    clerk && ready && user?.id ? (
      <UserButton />
    ) : (
      <Link
        href="/signin"
        onClick={() => setOpenOn(null)}
        className="block max-w-32 truncate rounded-lg px-3 py-2 text-sm hover:bg-muted"
      >
        {ready && user ? user.name : clerk ? "Sign in" : "Guest profile"}
      </Link>
    );

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container-page flex h-[68px] items-center gap-2">
        <Logo />
        <nav aria-label="Main" className="ml-8 hidden gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={path.startsWith(l.href) ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-2 text-sm transition-colors hover:text-foreground",
                path.startsWith(l.href)
                  ? "font-medium"
                  : "text-muted-foreground",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <span className="flex-1" />
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle dark mode"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Moon className="dark:hidden" />
          <Sun className="hidden dark:block" />
        </Button>
        <span className="hidden lg:block">{signIn}</span>
        <Button asChild size="sm" className="hidden min-[360px]:inline-flex">
          <Link href="/dashboard">
            {ready && (recent.length || user) ? "Dashboard" : "Start learning"}
            <ArrowRight />
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpenOn(open ? null : path)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav
          aria-label="Mobile"
          className="container-page flex flex-col border-t py-2 lg:hidden"
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpenOn(null)}
              className="rounded-lg px-3 py-3 hover:bg-muted"
            >
              {l.label}
            </Link>
          ))}
          <Link
            className="rounded-lg px-3 py-3 hover:bg-muted min-[360px]:hidden"
            onClick={() => setOpenOn(null)}
            href="/dashboard"
          >
            Dashboard
          </Link>
          {signIn}
        </nav>
      )}
    </header>
  );
}
