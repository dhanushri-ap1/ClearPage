"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BookOpen, Camera, ChartNoAxesColumn, ClipboardCheck, Compass, FileCheck2, Home, Library,
  Ellipsis, MessageCircle, Search, Settings, Timer, Type, Users, X, ZoomIn,
} from "lucide-react";
import { useApp, type LearningMode } from "@/lib/context/AppContext";

const studentGroups = [
  { label: "Study", items: [
    ["Home", "/student", Home], ["Reader", "/student/reader", BookOpen],
    ["Learning spaces", "/student/spaces", Compass], ["Library", "/student/library", Library],
  ] },
  { label: "Tools", items: [
    ["Scan", "/student/scan", Camera], ["My Map", "/student/map", ChartNoAxesColumn], ["Parked Thoughts", "/student/thoughts", ClipboardCheck],
    ["Focus Space", "/student/focus", Timer], ["Dyslexia Studio", "/student/dyslexia", Type], ["Low Vision Space", "/student/low-vision", Type], ["Reader tools", "/student/reader-tools", BookOpen],
    ["Study partner", "/student/tutor", MessageCircle], ["Quizzes", "/student/quiz", ClipboardCheck],
    ["Progress", "/student/progress", ChartNoAxesColumn], ["First-time setup", "/student/start", Settings],
  ] },
] as const;
const teacherGroups = [
  { label: "Teaching", items: [
    ["Overview", "/teacher", Home], ["My classes", "/teacher/classes", Users],
    ["Content review", "/teacher/review", FileCheck2],
    ["Class insights", "/teacher/analytics", ChartNoAxesColumn], ["Settings", "/settings", Settings],
  ] },
] as const;

export const learningModes: { id: LearningMode; label: string }[] = [
  { id: "adhd", label: "ADHD" }, { id: "dyslexia", label: "Dyslexia" }, { id: "low_vision", label: "Low vision" },
];

export function Shell({ children, role, focus }: { children: ReactNode; role?: "student" | "teacher"; focus?: boolean }) {
  const path = usePathname();
  const [workspace, setWorkspace] = useState<"student" | "teacher">("student");
  const currentRole = role ?? (path.startsWith("/teacher") ? "teacher" : path === "/settings" ? workspace : "student");
  useEffect(() => {
    if (path !== "/settings") sessionStorage.setItem("clearpage_workspace", currentRole);
    else if (sessionStorage.getItem("clearpage_workspace") === "teacher") setWorkspace("teacher");
  }, [path, currentRole]);

  const groups = currentRole === "teacher" ? teacherGroups : studentGroups;
  const items = groups.flatMap((group) => [...group.items]);
  const primaryLinks = currentRole === "student" ? studentGroups[0].items.slice(0, 4) : teacherGroups[0].items.slice(0, 3);
  const inLearningSpace = ["/student/focus", "/student/dyslexia", "/student/low-vision"].includes(path);
  const moreActive = !inLearningSpace && !primaryLinks.some(([, href]) => href === path);
  const currentLabel = items.find(([, href]) => href === path)?.[0];
  const { settings, updateSettings } = useApp();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const search = useRef<HTMLDialogElement>(null);
  const matches = items.filter(([label]) => label.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    function openSearch(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (search.current && !search.current.open) search.current.showModal();
      }
    }
    if (focus) return;
    window.addEventListener("keydown", openSearch);
    return () => window.removeEventListener("keydown", openSearch);
  }, [focus]);

  return (
    <div className="app-shell" data-focus-session={focus || undefined} data-reduced-motion={settings.reducedMotion || undefined} data-contrast={settings.themePreset === "high-contrast" || undefined}>
      <a href="#workspace-main" className="skip-link">Skip to content</a>
      <header className="topbar">
        <div className="flex items-center gap-3">
          <Link href="/" className="brand" aria-label="ClearPage public homepage">
            <span className="brand-mark"><BookOpen size={17} aria-hidden="true" /></span> ClearPage
          </Link>
          {!focus && currentLabel && <span className="topbar-location">{currentLabel}</span>}
        </div>
        <div className="flex items-center gap-1 sm:gap-3">
          <Link href="/settings" className="icon-button" aria-label="Accessibility settings" title="Accessibility settings"><Type size={21} aria-hidden="true" /><span className="hidden sm:inline">Accessibility</span></Link>
          {!focus && <button type="button" className="icon-button" aria-label="Search pages" title="Search pages"
            onClick={() => search.current?.showModal()}><Search size={19} /></button>}
          <button type="button" className="icon-button" aria-label="Magnifier" aria-pressed={settings.magnifierActive}
            onClick={() => updateSettings({ magnifierActive: !settings.magnifierActive })}>
            <ZoomIn size={19} /><span className="hidden sm:inline">Magnifier</span>
          </button>
        </div>
      </header>

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`} id="workspace-navigation">
        <nav aria-label={`${currentRole} workspace`}>
          {groups.map(({ label, items: links }) => (
            <div key={label} className="nav-group">
              {label !== "Tools" && <p className="nav-label">{label}</p>}
              {label === "Tools" ? <details className="nav-tools" open={links.some(([, href]) => path === href) || undefined}>
                <summary>Study tools</summary>
                {links.map(([name, href, Icon]) => <Link key={href} href={href} className={`nav-link ${path === href ? "active" : ""}`} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}><Icon size={17} aria-hidden="true" />{name}</Link>)}
              </details> : links.map(([name, href, Icon]) => (
                <Link key={href} href={href} className={`nav-link ${path === href ? "active" : ""}`}
                  aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>
                  <Icon size={17} aria-hidden="true" />{name}
                </Link>
              ))}
            </div>
          ))}
          <Link href="/signin" className="nav-link" onClick={() => setOpen(false)}>Sign in</Link>
        </nav>
      </aside>

      <main id="workspace-main" tabIndex={-1} className="main-area">{children}</main>

      <nav className="app-tabs" style={{ gridTemplateColumns: `repeat(${primaryLinks.length + 1}, minmax(0, 1fr))` }} aria-label="Quick navigation">
        {primaryLinks.map(([label, href, Icon]) => (
          <Link key={href} href={href} aria-current={(path === href || (href === "/student/spaces" && inLearningSpace)) && !open ? "page" : undefined} onClick={() => setOpen(false)}>
            <Icon size={21} aria-hidden="true" />{label === "Learning spaces" ? "Spaces" : label}
          </Link>
        ))}
        <button type="button" aria-expanded={open} aria-controls="workspace-navigation"
          data-active={open || moreActive} onClick={() => setOpen(!open)}>
          {open ? <X size={21} aria-hidden="true" /> : <Ellipsis size={21} aria-hidden="true" />}
          {open ? "Close" : "More"}
        </button>
      </nav>

      <dialog ref={search} className="page-search" aria-labelledby="page-search-label" onClose={() => setQuery("")}>
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 id="page-search-label" className="text-lg font-semibold">Find a page</h2>
          <button type="button" className="icon-button" aria-label="Close search" onClick={() => search.current?.close()}>
            <X size={18} />
          </button>
        </div>
        <input type="search" className="input" aria-label="Filter pages" placeholder="Search by name" autoFocus
          value={query} onChange={(event) => setQuery(event.target.value)} />
        <ul className="mt-3">
          {matches.map(([name, href, Icon]) => (
            <li key={href}><Link href={href} className="nav-link" onClick={() => search.current?.close()}>
              <Icon size={17} aria-hidden="true" />{name}
            </Link></li>
          ))}
        </ul>
        {!matches.length && <p className="muted mt-4" role="status">No pages match your search.</p>}
      </dialog>
    </div>
  );
}
