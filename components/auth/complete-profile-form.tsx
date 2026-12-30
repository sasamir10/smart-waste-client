"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCustomerProfile } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { authClient } from "@/lib/auth-client";
import { safeReturnTo, dashboardForRole } from "@/lib/auth/redirects";
import { normalizeCustomerPhone } from "@/lib/customer-profile";
import { LoadingState } from "@/components/shared/loading-state";

export function CompleteProfileForm() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState<string>();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [isPending, router, session]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedPhone = normalizeCustomerPhone(phone);
    if (!normalizedPhone) {
      setMessage("Enter a phone number of up to 32 characters.");
      return;
    }
    setPending(true);
    setMessage(undefined);
    try {
      const profile = await createCustomerProfile(normalizedPhone);
      const returnTo = safeReturnTo(
        new URLSearchParams(window.location.search).get("returnTo"),
      );
      router.replace(returnTo ?? dashboardForRole(profile.role));
    } catch (error) {
      setMessage(
        error instanceof ApiError && error.status === 409
          ? "This identity already has an application profile. Sign in again."
          : "We could not save your profile. Please retry.",
      );
    } finally {
      setPending(false);
    }
  }

  if (isPending || !session) {
    return <LoadingState label="Checking your sign-in" />;
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>Complete your Customer profile</CardTitle>
        <CardDescription>
          A phone number is required before you can use Customer services.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              autoComplete="tel"
              id="phone"
              maxLength={32}
              onChange={(event) => setPhone(event.target.value)}
              required
              type="tel"
              value={phone}
            />
          </div>
          {message && (
            <p className="text-sm text-destructive" role="alert">
              {message}
            </p>
          )}
          <Button className="w-full" disabled={pending} type="submit">
            {pending ? "Saving..." : "Save profile"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
