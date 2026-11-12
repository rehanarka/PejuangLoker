"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Loader2, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import type { MeResponse } from "@pejuang-loker/shared";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, errorMessage } from "@/lib/api";

const schema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter.").max(80),
  headline: z.string().max(120).optional(),
  phone: z.string().max(30).optional(),
  location: z.string().max(120).optional(),
  bio: z.string().max(2000).optional(),
  resumeUrl: z
    .string()
    .max(500)
    .refine(
      (value) => value === "" || /^https?:\/\/.+/.test(value),
      "URL CV harus diawali http:// atau https://.",
    )
    .optional(),
});

function listToText(values: string[]): string {
  return values.join(", ");
}

function textToList(value: string): string[] {
  return Array.from(
    new Set(
      value
        .split(/[,\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

export function ProfileForm({ me }: { me: MeResponse }) {
  const profile = me.profile;
  const [name, setName] = useState(me.user.name);
  const [headline, setHeadline] = useState(profile?.headline ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [location, setLocation] = useState(profile?.location ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [skills, setSkills] = useState(listToText(profile?.skills ?? []));
  const [preferredLocations, setPreferredLocations] = useState(
    listToText(profile?.preferredLocations ?? []),
  );
  const [preferredCategories, setPreferredCategories] = useState(
    listToText(profile?.preferredCategories ?? []),
  );
  const [resumeUrl, setResumeUrl] = useState(profile?.resumeUrl ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setErrors({});

    const payload = {
      name: name.trim(),
      headline: headline.trim() || undefined,
      phone: phone.trim() || undefined,
      location: location.trim() || undefined,
      bio: bio.trim() || undefined,
      resumeUrl: resumeUrl.trim(),
    };

    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setPending(true);
    try {
      await apiFetch("/me/profile", {
        method: "PATCH",
        body: JSON.stringify({
          ...parsed.data,
          resumeUrl: parsed.data.resumeUrl || undefined,
          skills: textToList(skills),
          preferredLocations: textToList(preferredLocations),
          preferredCategories: textToList(preferredCategories),
        }),
      });
      toast.success("Profil berhasil disimpan.");
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {error ? <Alert variant="error">{error}</Alert> : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserRound className="size-4 text-primary" /> Identitas
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Nama lengkap</Label>
            <Input
              id="profile-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name ? (
              <p className="text-xs text-destructive">{errors.name}</p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-email">Email</Label>
            <Input id="profile-email" value={me.user.email} readOnly disabled />
            <p className="text-xs text-muted-foreground">
              Email tidak dapat diubah dari halaman ini.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ringkasan profesional</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-headline">Headline</Label>
              <Input
                id="profile-headline"
                value={headline}
                onChange={(event) => setHeadline(event.target.value)}
                placeholder="Mis. Admin operasional berpengalaman 3 tahun"
                maxLength={120}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-phone">Nomor telepon</Label>
              <Input
                id="profile-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="08xxxxxxxxxx"
                maxLength={30}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-location">Lokasi saat ini</Label>
            <Input
              id="profile-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Mis. Jakarta, DKI Jakarta"
              maxLength={120}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-bio">Tentang kamu</Label>
            <Textarea
              id="profile-bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Ceritakan pengalaman, kekuatan, dan jenis pekerjaan yang kamu cari."
              maxLength={2000}
              className="min-h-28"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skill & preferensi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="profile-skills">Skill</Label>
            <Input
              id="profile-skills"
              value={skills}
              onChange={(event) => setSkills(event.target.value)}
              placeholder="Pisahkan dengan koma, mis. Excel, administrasi, komunikasi"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-locations">Preferensi lokasi</Label>
              <Input
                id="profile-locations"
                value={preferredLocations}
                onChange={(event) => setPreferredLocations(event.target.value)}
                placeholder="Mis. Jakarta, Surabaya"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="profile-categories">Preferensi kategori</Label>
              <Input
                id="profile-categories"
                value={preferredCategories}
                onChange={(event) => setPreferredCategories(event.target.value)}
                placeholder="Mis. Administrasi, Penjualan"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-resume">URL CV (opsional)</Label>
            <Input
              id="profile-resume"
              value={resumeUrl}
              onChange={(event) => setResumeUrl(event.target.value)}
              placeholder="https://drive.google.com/..."
              aria-invalid={Boolean(errors.resumeUrl)}
            />
            {errors.resumeUrl ? (
              <p className="text-xs text-destructive">{errors.resumeUrl}</p>
            ) : null}
            <p className="text-xs text-muted-foreground">
              Gunakan tautan yang dapat diakses. PejuangLoker belum menyimpan file CV.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-card">
        <p className="text-xs text-muted-foreground">
          Data profil hanya digunakan untuk pengalaman akunmu.
        </p>
        <Button type="submit" disabled={pending} className="h-10 px-4">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {pending ? "Menyimpan..." : "Simpan profil"}
        </Button>
      </div>
    </form>
  );
}
