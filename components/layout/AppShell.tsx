import { Shell } from "@/components/shell";

export function AppShell({ children, focus }: { children: React.ReactNode; focus?: boolean }) {
  return <Shell focus={focus}>{children}</Shell>;
}
