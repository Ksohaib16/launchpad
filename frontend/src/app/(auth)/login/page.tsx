import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

// The form reads ?next= from the URL.
export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
