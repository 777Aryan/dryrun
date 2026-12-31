import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page py-24">
      <h1 className="text-3xl font-semibold">This page isn&apos;t here</h1>
      <p className="mt-2 text-muted-foreground">The link may be old. Every lesson is listed under Courses.</p>
      <Button asChild className="mt-6"><Link href="/courses">Browse courses</Link></Button>
    </div>
  );
}
