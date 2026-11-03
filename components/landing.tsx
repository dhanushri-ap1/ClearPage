import Link from "next/link";
import { BookOpen, Camera, Headphones } from "lucide-react";

export default function Landing() {
  return (
    <main className="landing front-page">
      <header className="site-header">
        <Link href="/" className="brand"><span className="brand-mark"><BookOpen size={18} aria-hidden="true" /></span> ClearPage</Link>
        <Link href="/signin" className="btn btn-secondary">Sign in</Link>
      </header>
      <div className="front-content">
        <section className="front-intro" aria-labelledby="welcome-heading">
          <h1 id="welcome-heading">Study one idea<br className="hidden sm:block" /> at a time.</h1>
          <p>Bring a photo of your notes or start with a sample lesson. Choose whether to focus, read, or listen.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link className="btn btn-primary" href="/student/start">Start studying</Link>
            <Link className="text-link" href="/student">Open my workspace</Link>
          </div>
        </section>
        <section className="front-example" aria-labelledby="example-heading">
          <p className="section-label">Example lesson</p>
          <h2 id="example-heading">How plants make food</h2>
          <p>Plants use sunlight, water, and carbon dioxide to make glucose.</p>
          <div className="front-example-note">
            <BookOpen size={21} aria-hidden="true" />
            <p><strong>Key idea</strong><br />Glucose stores energy the plant can use to grow.</p>
          </div>
        </section>
        <section className="front-how" aria-labelledby="how-heading">
          <h2 id="how-heading">How it works</h2>
          <ol>
            <li><Headphones aria-hidden="true" size={21} /><div><h3>Choose how to study</h3><p>Focus on one idea, adjust the text, or hear the lesson aloud.</p></div></li>
            <li><Camera aria-hidden="true" size={21} /><div><h3>Choose what to study</h3><p>Take a photo, pick material from your library, or try a sample.</p></div></li>
            <li><BookOpen aria-hidden="true" size={21} /><div><h3>Come back when you’re ready</h3><p>Your workspace remembers where you stopped on this device.</p></div></li>
          </ol>
        </section>
      </div>
      <footer className="site-footer">
        <div><h2 className="font-semibold">Teaching with ClearPage?</h2><p>Open the teacher workspace for class material, review, and progress.</p></div>
        <Link href="/signup?role=teacher" className="btn btn-secondary">Teacher access</Link>
      </footer>
    </main>
  );
}
