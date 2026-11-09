import { notFound } from "next/navigation";
import { CuriosityWorkspace } from "@/components/curiosity/CuriosityWorkspace";
import { getCuriosityLessons } from "@/lib/curiosity-content";

export function generateStaticParams() {
  return getCuriosityLessons().map((lesson) => ({ slug: lesson.id }));
}

export default async function CuriosityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getCuriosityLessons().find((entry) => entry.id === slug);
  if (!lesson) notFound();
  return <CuriosityWorkspace lesson={lesson} />;
}
