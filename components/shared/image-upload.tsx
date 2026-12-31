"use client";
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/api/phase7";
import { Button } from "@/components/ui/button";

export type UploadPurpose = "CATEGORY_IMAGE" | "PROFILE_IMAGE" | "REQUEST_IMAGE" | "COLLECTION_PROOF" | "RECYCLING_EVIDENCE";
export type UploadedImageReference = {
  publicId: string;
  url: string;
  width?: number | null;
  height?: number | null;
};

export function ImageUpload({
  purpose,
  recordId,
  label = "Upload image",
  onUploaded,
}: {
  purpose: UploadPurpose;
  recordId?: string;
  label?: string;
  onUploaded?: (reference: UploadedImageReference) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [uploadedName, setUploadedName] = useState("");

  async function choose(file: File | undefined) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be no larger than 5 MB.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Use JPEG, PNG, or WebP.");
      return;
    }
    setBusy(true);
    setError("");
    setUploadedName("");
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
        reader.onerror = () => reject(new Error("Could not read the image."));
        reader.readAsDataURL(file);
      });
      const reference = await uploadImage({
        purpose,
        recordId,
        fileName: file.name,
        mimeType: file.type as "image/jpeg" | "image/png" | "image/webp",
        base64,
      });
      setUploadedName(file.name);
      onUploaded?.(reference);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => void choose(event.target.files?.[0])}
      />
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        {busy ? "Uploading..." : label}
      </Button>
      {uploadedName && (
        <p role="status" className="text-xs text-success">
          Uploaded: {uploadedName}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
