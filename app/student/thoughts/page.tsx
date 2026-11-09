import { AppShell } from "@/components/layout/AppShell";
import { ThoughtEditor } from "@/components/curiosity/ThoughtEditor";

export default function ThoughtsPage() {
  return <AppShell><div className="curiosity-space">
    <header className="page-heading"><h1>Parked Thoughts</h1></header>
    <p className="muted">A place for things you want to remember later.</p>
    <section className="curiosity-card" aria-label="Parked thoughts notebook"><ThoughtEditor showSaved /></section>
  </div></AppShell>;
}
