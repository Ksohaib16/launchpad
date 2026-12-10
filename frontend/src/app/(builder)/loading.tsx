import { Skeleton } from "@/components/ui/skeleton";

// Wraps every builder page in Suspense while it loads.
export default function Loading() {
  return <Skeleton className="h-svh rounded-none" />;
}
