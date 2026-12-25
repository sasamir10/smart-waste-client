"use client";
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/api/phase7";
import { Button } from "@/components/ui/button";

export type UploadPurpose = "CATEGORY_IMAGE" | "PROFILE_IMAGE" | "REQUEST_IMAGE" | "COLLECTION_PROOF" | "RECYCLING_EVIDENCE";

export function ImageUpload({ purpose, recordId, label = "Upload image", onUploaded }: { purpose: UploadPurpose; recordId?: string; label?: string; onUploaded?: (reference: { publicId: string; url: string }) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function choose(file: File | undefined) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError("Image must be no larger than 5 MB."); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Use JPEG, PNG, or WebP."); return; }
    setBusy(true); setError("");
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
        reader.onerror = () => reject(new Error("Could not read the image."));
        reader.readAsDataURL(file);
      });
      const reference = await uploadImage({ purpose, recordId, fileName: file.name, mimeType: file.type as "image/jpeg" | "image/png" | "image/webp", base64 });
      onUploaded?.(reference);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Upload failed.");
    } finally { setBusy(false); }
  }
  return (
    <div className="space-y-2">
      <input ref={inputRef} className="hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void choose(event.target.files?.[0])} />
      <Button type="button" variant="outline" disabled={busy} onClick={() => inputRef.current?.click()}>{busy ? "Uploading..." : label}</Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
