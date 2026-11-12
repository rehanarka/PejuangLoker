import type { Metadata } from "next";
import type { MeResponse } from "@pejuang-loker/shared";
import { PageHeader } from "@/components/ui/page-header";
import { serverFetch } from "@/lib/server-api";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = {
  title: "Profil & Preferensi",
};

export default async function ProfilePage() {
  const me = await serverFetch<MeResponse>("/me");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My Career"
        title="Profil & preferensi"
        description="Lengkapi profil agar pencarian kerja dan rekomendasi lebih relevan. Data profil bersifat privat."
      />
      <ProfileForm me={me} />
    </div>
  );
}
