import { Skeleton } from "@/components/ui/skeleton";

// The page reads the ticket id from the URL, so it needs this Suspense
// fallback while it loads.
export default function Loading() {
  return <Skeleton className="mx-auto h-80 w-full max-w-md rounded-xl" />;
}
