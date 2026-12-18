import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in · Placement Prep" };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen grid-cols-1 place-items-center px-4 py-12">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
