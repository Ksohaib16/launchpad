import Link from "next/link";
import { TicketPreview } from "@/components/home/ticket-preview";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";

const FEATURES = [
  "Drag-and-drop event pages",
  "Your own registration form",
  "QR tickets for check-in",
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col md:h-svh">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <span className="font-semibold tracking-tight">LaunchPad</span>
        <ModeToggle />
      </header>
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-10 md:grid-cols-2 md:py-0">
        <section className="space-y-6">
          <h1 className="text-4xl font-semibold tracking-tight text-balance lg:text-5xl">
            Plan the event. Build its page. Fill the seats.
          </h1>
          <p className="max-w-md text-lg text-pretty text-muted-foreground">
            Create an event, design its page without code, and collect
            registrations in one place.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/signup" />}
            >
              Get started
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link href="/login" />}
            >
              Log in
            </Button>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-sm text-muted-foreground">
            {FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-primary" />
                {feature}
              </li>
            ))}
          </ul>
        </section>
        <TicketPreview />
      </main>
    </div>
  );
}
