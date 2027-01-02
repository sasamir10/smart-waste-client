"use client";

import { useState } from "react";
import { getCurrentProfile, updateCustomerPhone } from "@/lib/api/auth";
import { useResource } from "@/components/shared/use-resource";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { normalizeCustomerPhone } from "@/lib/customer-profile";
import { ImageUpload } from "@/components/shared/image-upload";
import { AccountSecurityCard } from "@/components/auth/account-security-card";

export function CustomerProfile() {
  const { data, error, loading, retry } = useResource(getCurrentProfile);
  const [saved, setSaved] = useState(false);
  if (loading) return <LoadingState label="Loading profile" />;
  if (error || !data)
    return (
      <div role="alert">
        <p>{error ?? "Profile unavailable."}</p>
        <Button variant="outline" onClick={retry}>
          Try again
        </Button>
      </div>
    );
  return (
    <div className="space-y-3">
      {saved && <p role="status">Profile updated.</p>}
      <ProfileForm
        key={data.id + ":" + data.phone}
        name={data.name}
        email={data.email}
        phone={data.phone}
        onEdit={() => setSaved(false)}
        refresh={() => {
          setSaved(true);
          retry();
        }}
      />
      <AccountSecurityCard />
    </div>
  );
}

function ProfileForm({
  name,
  email,
  phone,
  onEdit,
  refresh,
}: {
  name: string | null;
  email: string | null;
  phone: string | null;
  onEdit: () => void;
  refresh: () => void;
}) {
  const [value, setValue] = useState(phone ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function save() {
    const normalized = normalizeCustomerPhone(value);
    if (!normalized) {
      setMessage("Enter a phone number of up to 32 characters.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      await updateCustomerPhone(normalized);
      refresh();
    } catch (reason) {
      setMessage(
        reason instanceof Error
          ? reason.message
          : "Profile could not be updated.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer profile"
        description="View your account information and update your contact phone. Name and email are read-only here."
      />
      <div className="max-w-xl rounded-xl border bg-card p-5">
        <ImageUpload purpose="PROFILE_IMAGE" label="Replace profile image" onUploaded={refresh} />
      </div>
      <form
        className="max-w-xl space-y-4 rounded-xl border bg-card p-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <div>
          <p className="text-sm text-muted-foreground">Full name</p>
          <p className="font-medium">{name ?? "Not provided"}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Email</p>
          <p>{email ?? "Not provided"}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="profile-phone">Phone number</Label>
          <Input
            id="profile-phone"
            type="tel"
            autoComplete="tel"
            maxLength={32}
            value={value}
            onChange={(e) => {
              onEdit();
              setMessage("");
              setValue(e.target.value);
            }}
          />
        </div>
        <Button disabled={busy} type="submit">
          {busy ? "Saving…" : "Save changes"}
        </Button>
        {message && (
          <p role="status" className="text-sm">
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
