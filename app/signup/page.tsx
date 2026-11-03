import Auth from "@/components/auth";

export default async function Page({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const { role } = await searchParams;
  return <Auth kind="signup" initialRole={role === "teacher" ? "teacher" : "student"} />;
}
