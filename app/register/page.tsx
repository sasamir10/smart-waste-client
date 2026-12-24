import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-center gap-6 px-5 py-12">
      <AuthForm mode="register" />
      <p className="text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link className="text-primary underline" href="/login">
          Sign in
        </Link>
      </p>
    </main>
  );
}
