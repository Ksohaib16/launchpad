"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-heading";
import { FormAlert } from "@/components/form-alert";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useResetPassword } from "@/hooks/use-auth";
import { showServerErrors } from "@/lib/form-errors";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/schemas/auth.schema";

export function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "" },
  });
  const resetPassword = useResetPassword();

  function onSubmit(values: ResetPasswordInput) {
    resetPassword.mutate(
      { ...values, token },
      { onError: (error) => showServerErrors(form, error) },
    );
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <AuthHeading
        title="Choose a new password"
        description="You'll be logged in with it right away."
      />
      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <FormAlert
            message={
              form.formState.errors.root && (
                <>
                  {form.formState.errors.root.message}.{" "}
                  <Link href="/forgot-password" className="underline">
                    Request a new link
                  </Link>
                </>
              )
            }
          />
          <TextField
            control={form.control}
            name="password"
            label="New password"
            type="password"
            autoComplete="new-password"
          />
          <Button
            type="submit"
            size="xl"
            disabled={resetPassword.isPending}
          >
            {resetPassword.isPending && <Spinner data-icon="inline-start" />}
            Save password
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
