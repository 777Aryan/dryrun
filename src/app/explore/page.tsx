import type { Metadata } from "next";
import { Suspense } from "react";
import { Explorer } from "@/components/course/explorer";

export const metadata: Metadata = { title: "Explore" };
export default function Explore() { return <Suspense><Explorer /></Suspense>; }
