import { TicketIcon } from "lucide-react";
import Link from "next/link";
import { AuthShowcase } from "@/components/auth/auth-showcase";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 md:px-10 md:py-8">
        <Link
          href="/"
          className="flex items-center gap-2 self-start text-lg font-semibold tracking-tight"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background">
            <TicketIcon className="size-4" />
          </span>
          LaunchPad
        </Link>
        <main className="flex flex-1 items-center justify-center py-6">
          {children}
        </main>
      </div>
      <div className="hidden p-3 lg:block">
        <AuthShowcase />
      </div>
    </div>
  );
}
