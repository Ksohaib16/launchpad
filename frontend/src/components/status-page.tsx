import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";

// One full-page message for URLs that lead nowhere: an unknown page, another
// organization's event, or a page that is locked.
export function StatusPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <Empty className="min-h-svh">
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center">
        {children}
        <Button nativeButton={false} render={<Link href="/events" />}>
          Go to events
        </Button>
      </EmptyContent>
    </Empty>
  );
}
