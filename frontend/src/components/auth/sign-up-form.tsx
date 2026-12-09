"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-heading";
import { FormAlert } from "@/components/form-alert";
import { useForm } from "react-hook-form";
import { ImageField } from "@/components/image-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useSignUp } from "@/hooks/use-auth";
import { showServerErrors } from "@/lib/form-errors";
import { signUpSchema, type SignUpInput } from "@/schemas/auth.schema";

export function SignUpForm() {
  const form = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      description: "",
    },
  });
  const signUp = useSignUp();

  function onSubmit(values: SignUpInput) {
    signUp.mutate(values, {
      onError: (error) => showServerErrors(form, error),
    });
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <AuthHeading
        title="Create your account"
        description="Set up your organization to start publishing events."
      />
      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          <FormAlert message={form.formState.errors.root?.message} />
          <ImageField control={form.control} name="logo" label="Logo" />
          <FieldGroup className="grid sm:grid-cols-2">
            <TextField
              control={form.control}
              name="name"
              label="Organization name"
              autoComplete="organization"
              placeholder="City Hospital"
            />
            <TextField
              control={form.control}
              name="phone"
              label="Phone"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
            />
          </FieldGroup>
          <FieldGroup className="grid sm:grid-cols-2">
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
              autoComplete="new-password"
            />
          </FieldGroup>
          <TextField
            control={form.control}
            name="description"
            label="About your organization"
            placeholder="A line or two about who you are"
            optional
            multiline
          />
          <Button
            type="submit"
            size="xl"
            disabled={signUp.isPending}
          >
            {signUp.isPending && <Spinner data-icon="inline-start" />}
            Create account
          </Button>
        </FieldGroup>
      </form>
      <p className="text-sm text-muted-foreground">
        Already have an account?{" "}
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
