import type { Metadata } from "next";
import { Catalog } from "@/components/course/catalog";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Courses" };
export default function Courses() {
  return <div className="container-page"><PageHeader title="Courses">Six paths, each built from short lessons.</PageHeader><Catalog /></div>;
}
