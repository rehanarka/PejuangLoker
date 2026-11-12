import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/server-api";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login?next=/admin");
  if (session.user.role !== "ADMIN") redirect("/jobs");
  return <>{children}</>;
}
