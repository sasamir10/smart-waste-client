"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/client";
import { createCustomerProfile, getCurrentProfile } from "@/lib/api/auth";
import { authClient } from "@/lib/auth-client";
import { safeReturnTo, dashboardForRole } from "@/lib/auth/redirects";
import { getAuthBaseUrl, isGoogleLoginEnabled } from "@/lib/env";

type AuthFormProps = { mode: "login" | "register" };

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const registering = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [errorMessage, setErrorMessage] = useState<string>();
  const [pending, setPending] = useState(false);

  async function continueToWorkspace() {
    try {
      const profile = await getCurrentProfile();
      const returnTo = safeReturnTo(
        new URLSearchParams(window.location.search).get("returnTo"),
      );
      router.replace(returnTo ?? dashboardForRole(profile.role));
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === "PROFILE_SETUP_REQUIRED"
      ) {
        router.replace(
          `/complete-profile?returnTo=${encodeURIComponent(
            safeReturnTo(
              new URLSearchParams(window.location.search).get("returnTo"),
            ) ?? "/dashboard",
          )}`,
        );
        return;
      }
      throw error;
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(undefined);
    if (!getAuthBaseUrl()) {
      setErrorMessage("Authentication service is not configured.");
      return;
    }
    setPending(true);
    try {
      if (registering) {
        const result = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (result.error) {
          setErrorMessage("We could not create an account with those details.");
          return;
        }
        await createCustomerProfile(phone.trim());
        router.replace("/dashboard");
      } else {
        const result = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (result.error) {
          setErrorMessage("Sign-in failed. Check your credentials and retry.");
          return;
        }
        await continueToWorkspace();
      }
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === "PROFILE_SETUP_REQUIRED"
      ) {
        router.replace("/complete-profile");
        return;
      }
      setErrorMessage(
        registering
          ? "We could not complete registration. Retry or sign in."
          : "The sign-in service is temporarily unavailable.",
      );
    } finally {
      setPending(false);
    }
  }

  async function signInWithGoogle() {
    setErrorMessage(undefined);
    if (!getAuthBaseUrl()) {
      setErrorMessage("Authentication service is not configured.");
      return;
    }
    setPending(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/auth/callback`,
      });
      if (result.error) {
        setErrorMessage("Google sign-in could not be started.");
      }
    } catch {
      setErrorMessage("Google sign-in is temporarily unavailable.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>{registering ? "Create your account" : "Sign in"}</CardTitle>
        <CardDescription>
          {registering
            ? "New accounts are created with the Customer role."
            : "Sign in to continue to your Smart Waste workspace."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={submit}>
          {registering && (
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                autoComplete="name"
                id="name"
                maxLength={120}
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              autoComplete="email"
              id="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </div>
          {registering && (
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
          )}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              autoComplete={registering ? "new-password" : "current-password"}
              id="password"
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </div>
          {errorMessage && (
            <p className="text-sm text-destructive" role="alert">
              {errorMessage}
            </p>
          )}
          <Button className="w-full" disabled={pending} type="submit">
            {pending
              ? "Please wait..."
              : registering
                ? "Create Customer account"
                : "Sign in"}
          </Button>
        </form>
        {isGoogleLoginEnabled() && (
          <>
            <div className="my-4 text-center text-xs text-muted-foreground">
              or
            </div>
            <Button
              className="w-full"
              disabled={pending}
              onClick={signInWithGoogle}
              type="button"
              variant="outline"
            >
              Continue with Google
            </Button>
          </>
        )}
      </CardContent>
      <CardFooter className="text-xs text-muted-foreground">
        Roles are assigned by the platform and cannot be chosen during signup.
      </CardFooter>
    </Card>
  );
}
