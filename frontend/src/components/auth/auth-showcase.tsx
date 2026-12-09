import { ClipboardListIcon, LayoutTemplateIcon, UsersIcon } from "lucide-react";

const steps = [
  {
    icon: LayoutTemplateIcon,
    title: "Build the event page",
    text: "Add the schedule, speakers, venue and FAQs, and publish it at your own link.",
  },
  {
    icon: ClipboardListIcon,
    title: "Create the registration form",
    text: "Choose the fields you need and set ticket categories with seat limits.",
  },
  {
    icon: UsersIcon,
    title: "Track who's coming",
    text: "See every registration, search and filter participants, and export them.",
  },
];

export function AuthShowcase() {
  return (
    <div className="flex h-full items-center rounded-2xl bg-secondary p-12 xl:p-16">
      <div className="flex max-w-md flex-col gap-10">
        <h2 className="text-4xl leading-tight font-semibold tracking-tight">
          Run your events from one place
        </h2>
        <ul className="flex flex-col gap-7">
          {steps.map((step) => (
            <li key={step.title} className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card shadow-xs">
                <step.icon className="size-5" />
              </span>
              <div className="flex flex-col gap-1">
                <p className="font-medium">{step.title}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
