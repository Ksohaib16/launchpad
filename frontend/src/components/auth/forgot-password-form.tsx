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
import { useRequestPasswordReset } from "@/hooks/use-auth";
import { showServerErrors } from "@/lib/form-errors";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/schemas/auth.schema";

export function ForgotPasswordForm() {
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const requestReset = useRequestPasswordReset();

  function onSubmit(values: ForgotPasswordInput) {
    requestReset.mutate(values, {
      onError: (error) => showServerErrors(form, error),
    });
  }

  if (requestReset.isSuccess) {
    return (
      <div className="flex w-full max-w-sm flex-col gap-8">
        <AuthHeading
          title="Check your email"
          description={`If an account exists for ${requestReset.variables.email}, we sent a link to reset your password. It works for one hour.`}
        />
        <Button
          variant="outline"
          size="xl"
          nativeButton={false}
          render={<Link href="/login" />}
        >
          Back to log in
        </Button>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <AuthHeading
        title="Reset your password"
        description="Enter your account's email and we'll send you a reset link."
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
          <Button
            type="submit"
            size="xl"
            disabled={requestReset.isPending}
          >
            {requestReset.isPending && <Spinner data-icon="inline-start" />}
            Send reset link
          </Button>
        </FieldGroup>
      </form>
      <p className="text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
