"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BookOpen } from "lucide-react";

type Role = "student" | "teacher";
const headings = { signin: "Sign in", signup: "Create an account", forgot: "Reset your password" };

export default function Auth({ kind, initialRole = "student" }: { kind: keyof typeof headings; initialRole?: Role }) {
  const [role, setRole] = useState<Role>(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const router = useRouter();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!email.trim().includes("@")) return setError("Enter a valid email address.");
    if (kind !== "forgot" && password.length < 8) return setError("Password must be at least 8 characters.");
    if (kind === "signup" && !name.trim()) return setError("Please enter your name.");
    if (kind === "forgot") return setDone(true);
    router.push(role === "teacher" ? "/teacher" : kind === "signup" ? "/student/start" : "/student");
  }

  return (
    <main className="auth-page">
      <header className="site-header">
        <Link href="/" className="brand"><span className="brand-mark"><BookOpen size={17} /></span> ClearPage</Link>
        <Link href="/" className="text-link">Back to home</Link>
      </header>
      <section className="auth-panel">
        <h1>{done ? "Password reset demo" : headings[kind]}</h1>
        {!done && <p className="muted mt-3">Demo access. You can explore a workspace without entering personal details.</p>}
        {!done && kind !== "forgot" && <Link className="btn btn-secondary mt-4" href={role === "teacher" ? "/teacher" : "/student/start"}>Explore as {role === "teacher" ? "a teacher" : "a learner"}</Link>}
        {done ? (
          <p className="muted mt-4">In a live account, you would receive password reset instructions at {email}.</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            {kind === "signup" && <label className="form-label">Name<input className="input" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} /></label>}
            <label className="form-label">Email address<input className="input" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            {kind !== "forgot" && <>
              <label className="form-label">Password<input className="input" type="password" autoComplete={kind === "signup" ? "new-password" : "current-password"}
                value={password} onChange={(event) => setPassword(event.target.value)} /></label>
              <label className="form-label">Workspace<select className="input" value={role} onChange={(event) => setRole(event.target.value as Role)}>
                <option value="student">Student</option><option value="teacher">Teacher</option>
              </select></label>
            </>}
            {kind === "signin" && <Link href="/forgot-password" className="text-link">Forgot password?</Link>}
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button className="btn btn-primary w-full" type="submit">{kind === "forgot" ? "Preview password reset" : headings[kind]}</button>
          </form>
        )}
        <p className="muted text-sm mt-6">
          {kind === "signin" ? "New to ClearPage? " : ""}
          <Link className="text-link" href={kind === "signin" ? "/signup" : "/signin"}>
            {kind === "signin" ? "Create an account" : "Back to sign in"}
          </Link>
        </p>
        <p className="auth-note">Demo authentication. Credentials are never sent or stored.</p>
      </section>
    </main>
  );
}
