import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-6 px-5 py-12">
      <AuthForm mode="login" />
      <p className="text-center text-sm text-muted-foreground">
        Need an account?{" "}
        <Link className="text-primary underline" href="/register">
          Register
        </Link>
      </p>
    </main>
  );
}
