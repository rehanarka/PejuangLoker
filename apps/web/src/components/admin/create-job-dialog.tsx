"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { AdminCompanyOption, CategoryOption } from "@pejuang-loker/shared";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { JobForm } from "./job-form";

export function CreateJobDialog({
  companies,
  categories,
}: {
  companies: AdminCompanyOption[];
  categories: CategoryOption[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        className="h-10 bg-primary px-4 text-primary-foreground hover:bg-primary/90"
      >
        <Plus className="size-4" /> Tambah lowongan
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Tambah lowongan"
        description="Lowongan baru langsung aktif. Gunakan laporan pengguna untuk meninjau masalah."
        className="sm:max-w-3xl"
      >
        <JobForm
          companies={companies}
          categories={categories}
          onSuccess={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}
