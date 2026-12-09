"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-heading";
import { FormAlert } from "@/components/form-alert";
import { useForm } from "react-hook-form";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useLogin } from "@/hooks/use-auth";
import { showServerErrors } from "@/lib/form-errors";
import { loginSchema, type LoginInput } from "@/schemas/auth.schema";

export function LoginForm() {
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const login = useLogin();

  function onSubmit(values: LoginInput) {
    login.mutate(values, {
      onError: (error) => showServerErrors(form, error),
    });
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <AuthHeading
        title="Welcome back"
        description="Log in to manage your events and registrations."
      />
      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <FormAlert message={form.formState.errors.root?.message} />
          <TextField
            control={form.control}
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@organization.com"
          />
          <TextField
            control={form.control}
            name="password"
            label="Password"
            type="password"
            autoComplete="current-password"
          />
          <Link
            href="/forgot-password"
            className="-mt-2 self-end text-sm font-medium underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
          <Button
            type="submit"
            size="xl"
            disabled={login.isPending}
          >
            {login.isPending && <Spinner data-icon="inline-start" />}
            Log in
          </Button>
        </FieldGroup>
      </form>
      <p className="text-sm text-muted-foreground">
        New to LaunchPad?{" "}
        <Link
          href="/signup"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
