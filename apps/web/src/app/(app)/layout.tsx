import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getSession } from "@/lib/server-api";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  return <AppShell user={session?.user ?? null}>{children}</AppShell>;
}
