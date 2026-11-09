import Link from "next/link";
import { BookOpen, Ear, Focus, Type } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

const spaces = [
  { href: "/student/focus", Icon: Focus, label: "ADHD Focus Space", description: "Work on one idea at a time, with a quiet layout and optional breaks." },
  { href: "/student/dyslexia", Icon: Type, label: "Dyslexia Studio", description: "Read short paragraphs with a reading guide and adjustable spacing." },
  { href: "/student/low-vision", Icon: Ear, label: "Low Vision Space", description: "Listen by section and use large text, contrast, or magnification." },
];

export default function LearningSpacesPage() {
  return <AppShell>
    <div className="curiosity-space">
      <header className="page-heading">
        <div><h1>Learning spaces</h1><p className="muted mt-2">Choose a different way to study the same lesson.</p></div>
      </header>
      <ul className="setup-choices">
        {spaces.map(({ href, Icon, label, description }) => <li key={href}>
          <Link className="setup-choice" href={href}>
            <Icon size={24} aria-hidden="true" /><span><strong>{label}</strong><span>{description}</span></span>
          </Link>
        </li>)}
      </ul>
      <Link href="/student/reader" className="btn btn-secondary justify-self-start"><BookOpen size={20} aria-hidden="true" /> Open Reader</Link>
    </div>
  </AppShell>;
}
