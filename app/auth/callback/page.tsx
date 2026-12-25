import { Suspense } from "react";
import { AuthCallback } from "@/components/auth/auth-callback";

export default function AuthCallbackPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl items-center justify-center px-5 py-12">
      <Suspense fallback={<p>Completing sign-in</p>}>
        <AuthCallback />
      </Suspense>
    </main>
  );
}
