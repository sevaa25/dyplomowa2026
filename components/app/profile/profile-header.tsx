"use client";

import { ChangeEvent, useRef, useState, useTransition } from "react";
import { Calendar, Camera, Check, Pencil, Trash2, X } from "lucide-react";
import { Rola } from "@prisma/client";
import { updateProfile } from "@/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import Image from "next/image";

interface ProfileHeaderProps {
  name: string;
  avatar: string | null;
  role: Rola;
  memberSince: string;
  isOwner: boolean;
}

const MAX_FILE_BYTES = 500 * 1024;

export default function ProfileHeader({ name, avatar, role, memberSince, isOwner}: ProfileHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(name);
  const [avatarDraft, setAvatarDraft] = useState<string | null>(avatar);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formattedDate = new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric"}).format(new Date(memberSince));
  const currentAvatar = isEditing ? avatarDraft : avatar;
  const currentInitial = (isEditing ? nameDraft : name).trim().charAt(0) || "U";
  
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.add({ type: "error", description: "Wybierz plik graficzny (PNG, JPG, WebP)." });
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      toast.add({ type: "error", description: "Zdjęcie może mieć maksymalnie 500 KB." });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setAvatarDraft(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleOpenEdit = () => {
    setNameDraft(name);
    setAvatarDraft(avatar);
    setIsEditing(true);
  };

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateProfile({ name: nameDraft, avatar: avatarDraft });
      if (!result.success) {
        toast.add({ type: "error", description: result.error });
        return;
      }
      setIsEditing(false);
      toast.add({ type: "success", description: "Zaktualizowano profil." });
    });
  };

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4 sm:gap-5">
        <div className="relative shrink-0">
          {currentAvatar ? (
            <Image src={currentAvatar} alt={name} width={80} height={80} unoptimized
              className="h-20 w-20 rounded-full border-2 border-border object-cover shadow-xs"/>
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-border bg-blue-950 text-2xl font-bold uppercase text-white shadow-xs">
              {currentInitial}
            </div>
          )}

          {isEditing && (
            <>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden"/>
              <button type="button" disabled={isPending} onClick={() => fileInputRef.current?.click()} title="Zmień zdjęcie"
                className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-transform hover:text-primary active:scale-95">
                <Camera className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        <div className="min-w-0 space-y-1.5">
          {isEditing ? (
            <div className="space-y-2">
              <Input value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} placeholder="Twoja nazwa użytkownika"
                disabled={isPending} className="h-9 max-w-xs bg-background text-sm"/>
              {avatarDraft && (
                <button type="button" disabled={isPending} onClick={() => setAvatarDraft(null)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-3 w-3" />
                  Usuń zdjęcie
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-xl font-bold text-foreground sm:text-2xl">{name}</h1>
                {role === "ADMIN" && (
                  <span className="rounded border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                    ADMIN
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                <span>Członek od: {formattedDate}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {isOwner && (
        <div className="flex shrink-0 items-center gap-2">
          {isEditing ? (
            <>
              <Button type="button" variant="ghost" size="sm" disabled={isPending} onClick={() => setIsEditing(false)}>
                <X className="mr-1.5 h-4 w-4" />
                Anuluj
              </Button>
              <Button type="button" size="sm" disabled={isPending || nameDraft.trim().length < 2} onClick={handleSave}>
                <Check className="mr-1.5 h-4 w-4" />
                Zapisz
              </Button>
            </>
          ) : (
            <Button type="button" variant="outline" size="sm" onClick={handleOpenEdit}>
              <Pencil className="mr-1.5 h-3.5 w-3.5" />
              Edytuj profil
            </Button>
          )}
        </div>
      )}
    </div>
  );
}