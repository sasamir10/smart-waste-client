"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import {
  changeAccountPassword,
  getAccountSecurity,
  setAccountPassword,
} from "@/lib/api/auth";
import {
  validateChangePassword,
  validateNewPassword,
} from "@/lib/account-security";
import { useResource } from "@/components/shared/use-resource";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function PasswordInput({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          minLength={8}
          maxLength={128}
          required
          className="pr-10"
        />
        <button
          type="button"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          onClick={() => setVisible((prev) => !prev)}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </div>
  );
}

export function AccountSecurityCard() {
  const { data, error, loading, retry } = useResource(getAccountSecurity);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  if (loading) {
    return (
      <div className="max-w-xl">
        <LoadingState label="Loading account security" variant="form" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        role="alert"
        className="max-w-xl space-y-3 rounded-xl border bg-card p-5"
      >
        <p className="text-sm text-destructive">
          {error ?? "Account security settings are unavailable."}
        </p>
        <Button variant="outline" onClick={retry}>
          Try again
        </Button>
      </div>
    );
  }

  const hasPassword = data.hasPassword;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setFormError("");
    setSuccessMessage("");

    const validationError = hasPassword
      ? validateChangePassword(currentPassword, newPassword, confirmPassword)
      : validateNewPassword(newPassword, confirmPassword);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setBusy(true);
    try {
      if (hasPassword) {
        await changeAccountPassword(currentPassword, newPassword);
        setSuccessMessage(
          "Your EcoLoop password was updated. Your current session remains active.",
        );
      } else {
        await setAccountPassword(newPassword);
        setSuccessMessage(
          "Password set. You can now sign in with your email and password or Continue with Google.",
        );
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      retry();
    } catch (reason) {
      setFormError(
        reason instanceof Error
          ? reason.message
          : "Could not update password.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="account-security-heading"
      className="max-w-xl space-y-4 rounded-xl border bg-card p-5 shadow-card"
    >
      <div className="flex items-start gap-3">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
          aria-hidden="true"
        >
          {hasPassword ? (
            <ShieldCheck className="size-5" />
          ) : (
            <KeyRound className="size-5" />
          )}
        </span>
        <div className="space-y-1">
          <h2 id="account-security-heading" className="text-lg font-semibold">
            Account Security
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {hasPassword
              ? data.hasGoogle
                ? "Email/password and Google sign-in are both enabled for this account. Change your EcoLoop password below."
                : "Email/password sign-in is enabled for this account. Change your EcoLoop password below."
              : "Your account currently uses Google sign-in. Set a password to also sign in with your email and password."}
          </p>
        </div>
      </div>

      {successMessage && (
        <p
          role="status"
          className="rounded-lg border border-success/30 bg-success-surface px-3 py-2 text-sm text-success"
        >
          {successMessage}
        </p>
      )}
      {formError && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive-surface px-3 py-2 text-sm text-destructive"
        >
          {formError}
        </p>
      )}

      <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)}>
        {hasPassword && (
          <PasswordInput
            id="security-current-password"
            label="Current Password"
            value={currentPassword}
            onChange={setCurrentPassword}
            autoComplete="current-password"
            placeholder="Enter your current password"
          />
        )}
        <PasswordInput
          id="security-new-password"
          label="New Password"
          value={newPassword}
          onChange={setNewPassword}
          autoComplete="new-password"
          placeholder="At least 8 characters with a letter and number"
        />
        <PasswordInput
          id="security-confirm-password"
          label="Confirm Password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          placeholder="Re-enter your new password"
        />
        <Button type="submit" disabled={busy}>
          {busy
            ? "Saving..."
            : hasPassword
              ? "Change Password"
              : "Set Password"}
        </Button>
      </form>
    </section>
  );
}
