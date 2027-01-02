"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/client";
import { createCustomerProfile, getCurrentProfile } from "@/lib/api/auth";
import { authClient, refreshClientSession } from "@/lib/auth-client";
import {
  completeProfilePath,
  dashboardForRole,
  needsCustomerProfileCompletion,
  safeReturnTo,
} from "@/lib/auth/redirects";
import { normalizeCustomerPhone } from "@/lib/customer-profile";
import { getAuthBaseUrl, isGoogleLoginEnabled } from "@/lib/env";

type AuthFormProps = { mode: "login" | "register" };

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="size-4.5 shrink-0" viewBox="0 0 24 24">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const registering = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [emailPending, setEmailPending] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  const pending = emailPending || googlePending;

  function getReturnToParam() {
    return safeReturnTo(
      new URLSearchParams(window.location.search).get("returnTo"),
    );
  }

  async function continueToWorkspace() {
    const returnTo = getReturnToParam();
    try {
      const profile = await getCurrentProfile();
      if (needsCustomerProfileCompletion(profile)) {
        router.replace(completeProfilePath(returnTo));
        return;
      }
      router.replace(returnTo ?? dashboardForRole(profile.role));
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === "PROFILE_SETUP_REQUIRED"
      ) {
        router.replace(
          `/complete-profile?returnTo=${encodeURIComponent(
            returnTo ?? "/dashboard",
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
    if (registering) {
      const normalizedPhone = normalizeCustomerPhone(phone);
      if (!normalizedPhone) {
        setErrorMessage("Enter a phone number of up to 32 characters.");
        return;
      }
    }
    setEmailPending(true);
    try {
      if (registering) {
        const normalizedPhone = normalizeCustomerPhone(phone);
        if (!normalizedPhone) {
          setErrorMessage("Enter a phone number of up to 32 characters.");
          return;
        }
        const result = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (result.error) {
          setErrorMessage("We could not create an account with those details.");
          return;
        }
        await createCustomerProfile(normalizedPhone);
        await refreshClientSession();
        router.replace("/dashboard");
      } else {
        const result = await authClient.signIn.email({
          email: email.trim().toLowerCase(),
          password,
        });
        if (result.error) {
          const status = result.error.status;
          if (status === 429) {
            setErrorMessage(
              "Too many sign-in attempts. Please wait a minute and try again.",
            );
          } else if (status === 403) {
            setErrorMessage(
              result.error.message ||
                "Your account cannot sign in with email and password yet.",
            );
          } else if (typeof status === "number" && status >= 500) {
            setErrorMessage(
              "The sign-in service is temporarily unavailable. Please try again.",
            );
          } else {
            setErrorMessage(
              "Sign-in failed. Check your credentials and retry.",
            );
          }
          return;
        }
        await refreshClientSession();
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
      setEmailPending(false);
    }
  }

  async function signInWithGoogle() {
    setErrorMessage(undefined);
    if (!getAuthBaseUrl()) {
      setErrorMessage("Authentication service is not configured.");
      return;
    }
    if (!isGoogleLoginEnabled()) {
      setErrorMessage(
        "Google sign-in is not configured in this environment. Configure Google OAuth credentials or continue with email.",
      );
      return;
    }
    setGooglePending(true);
    try {
      const returnTo = getReturnToParam();
      const callbackURL = returnTo
        ? `${window.location.origin}/auth/callback?returnTo=${encodeURIComponent(returnTo)}`
        : `${window.location.origin}/auth/callback`;
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
      if (result.error) {
        setErrorMessage(
          result.error.message || "Google sign-in could not be started.",
        );
        setGooglePending(false);
      }
    } catch {
      setErrorMessage("Google sign-in is temporarily unavailable.");
      setGooglePending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          {registering ? "Join EcoLoop" : "Welcome back"}
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {registering ? "Create your account" : "Pick up where you left off."}
        </h2>
        <p className="text-sm text-muted-foreground">
          {registering
            ? "Create a Customer account to schedule pickups and track recycling."
            : "Sign in to manage waste collection requests and recycling activity."}
        </p>
      </div>

      <Button
        className="h-11 w-full gap-2.5 rounded-xl border-border bg-card text-sm font-medium text-foreground shadow-xs hover:bg-muted/60"
        disabled={pending}
        onClick={signInWithGoogle}
        type="button"
        variant="outline"
      >
        {googlePending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <GoogleIcon />
        )}
        <span>
          {googlePending ? "Redirecting to Google..." : "Continue with Google"}
        </span>
      </Button>

      <div className="relative flex items-center py-0.5">
        <div className="grow border-t border-border" />
        <span className="mx-3 shrink-0 text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Or use email
        </span>
        <div className="grow border-t border-border" />
      </div>

      <form className="space-y-4" onSubmit={submit}>
        {registering && (
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <div className="relative">
              <User
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                autoComplete="name"
                className="h-11 rounded-xl bg-card pl-10 pr-3.5"
                id="name"
                maxLength={120}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your full name"
                required
                value={name}
              />
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              autoComplete="email"
              className="h-11 rounded-xl bg-card pl-10 pr-3.5"
              id="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
          </div>
        </div>

        {registering && (
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone number</Label>
            <div className="relative">
              <Phone
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                autoComplete="tel"
                className="h-11 rounded-xl bg-card pl-10 pr-3.5"
                id="phone"
                maxLength={32}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+880 1XXX-XXXXXX"
                required
                type="tel"
                value={phone}
              />
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              autoComplete={registering ? "new-password" : "current-password"}
              className="h-11 rounded-xl bg-card pl-10 pr-11"
              id="password"
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={
                registering ? "At least 8 characters" : "Your password"
              }
              required
              type={showPassword ? "text" : "password"}
              value={password}
            />
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setShowPassword((prev) => !prev)}
              type="button"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {!registering && (
            <p className="text-right text-xs text-muted-foreground">
              Forgot password? Password reset is currently not enabled.
            </p>
          )}
        </div>

        {errorMessage && (
          <div
            className="rounded-xl border border-destructive/25 bg-destructive-surface px-3.5 py-2.5 text-sm text-destructive"
            role="alert"
          >
            {errorMessage}
          </div>
        )}

        <Button
          className="h-11 w-full gap-2 rounded-xl text-sm font-medium"
          disabled={pending}
          type="submit"
        >
          {emailPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>
                {registering ? "Creating account..." : "Signing in..."}
              </span>
            </>
          ) : (
            <>
              <span>{registering ? "Create Customer account" : "Sign in"}</span>
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>

      <div className="space-y-3 border-t border-border pt-4 text-center">
        <p className="text-sm text-muted-foreground">
          {registering ? (
            <>
              Already registered?{" "}
              <Link
                className="font-medium text-primary underline-offset-4 hover:underline"
                href="/login"
              >
                Sign in
              </Link>
            </>
          ) : (
            <>
              Need an account?{" "}
              <Link
                className="font-medium text-primary underline-offset-4 hover:underline"
                href="/register"
              >
                Create an account
              </Link>
            </>
          )}
        </p>
        <p className="text-xs text-muted-foreground">
          New registrations receive the Customer role. Roles are assigned and
          verified by the backend.
        </p>
      </div>
    </div>
  );
}
