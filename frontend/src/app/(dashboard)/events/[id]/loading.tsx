import { Skeleton } from "@/components/ui/skeleton";

// Wraps the event pages (and the event header layout) in Suspense while they
// load.
export default function Loading() {
  return <Skeleton className="h-80 rounded-xl" />;
}
