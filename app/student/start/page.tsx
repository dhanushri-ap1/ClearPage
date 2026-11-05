"use client";

import { ComfortControls } from "@/components/accessibility/ComfortControls";
import Link from "next/link";
import { BookOpen, Camera, Library } from "lucide-react";
import { useRef, useState } from "react";

export default function StartPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const heading = useRef<HTMLHeadingElement>(null);

  function changeStep(next: 1 | 2) {
    setStep(next);
    requestAnimationFrame(() => heading.current?.focus());
  }

  return (
    <main className="auth-page setup-page">
      <header className="site-header">
        <Link href="/" className="brand"><span className="brand-mark"><BookOpen size={18} aria-hidden="true" /></span> ClearPage</Link>
        <Link href="/student" className="text-link">Skip setup</Link>
      </header>
      <section className="setup-panel" aria-labelledby="setup-title">
        <p className="section-label">Step {step} of 2</p>
        <h1 id="setup-title" ref={heading} tabIndex={-1}>{step === 1 ? "Make it comfortable" : "What would you like to study?"}</h1>
        {step === 1 ? <>
          <p className="muted">Adjust the preview, or come back to Comfort anytime.</p>
          <ComfortControls />
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => changeStep(2)}>Choose study material</button>
            <button type="button" className="btn btn-secondary" onClick={() => changeStep(2)}>Skip comfort setup</button>
          </div>
        </> : <>
          <ul className="setup-choices">
            <li><Link className="setup-choice" href="/student/library">
              <Library size={22} aria-hidden="true" /><span><strong>Choose from library</strong><span>Open a lesson in Reader.</span></span>
            </Link></li>
            <li><Link className="setup-choice" href="/student/scan">
              <Camera size={22} aria-hidden="true" /><span><strong>Take a photo</strong><span>Turn a page of your notes into a lesson.</span></span>
            </Link></li>
          </ul>
          <button type="button" className="text-link justify-self-start" onClick={() => changeStep(1)}>Back to Comfort setup</button>
        </>}
      </section>
    </main>
  );
}
