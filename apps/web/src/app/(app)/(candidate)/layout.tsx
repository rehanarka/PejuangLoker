import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/server-api";

export default async function CandidateLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  return <>{children}</>;
}
