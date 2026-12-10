import { CircleCheckIcon } from "lucide-react";
import Image from "next/image";
import type { Registration } from "@/types/form";

// Shown in place of the form once someone is registered.
export function RegistrationConfirmed({
  registration,
}: {
  registration: Registration;
}) {
  return (
    <div className="flex flex-col items-center gap-5 py-4 text-center">
      <CircleCheckIcon className="size-12 text-green-600" />
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-tight">
          You&apos;re registered, {registration.name}!
        </h2>
        <p className="text-muted-foreground">
          We&apos;ve sent the details to {registration.email}.
        </p>
      </div>
      <div className="flex w-full flex-col items-center gap-1 rounded-2xl border bg-muted/50 p-5">
        <Image
          src={registration.qrCode}
          alt="Your ticket QR code"
          width={200}
          height={200}
          unoptimized
          className="mb-3 rounded-lg bg-white"
        />
        <p className="text-sm text-muted-foreground">Registration ID</p>
        <p className="font-mono text-3xl font-semibold tracking-widest">
          {registration.code}
        </p>
        <p className="text-sm text-muted-foreground">
          {registration.ticket} ticket
        </p>
      </div>
      <p className="text-sm text-muted-foreground">
        Show this QR code at the door. Take a screenshot, or find it in your
        email.
      </p>
    </div>
  );
}
