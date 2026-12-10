"use client";

import { useQuery } from "@tanstack/react-query";
import { eventsKey } from "@/hooks/use-events";
import { getDashboard } from "@/services/dashboard.service";

// Under the events key, so event changes refresh it.
export function useDashboard() {
  return useQuery({
    queryKey: [...eventsKey, "dashboard"],
    queryFn: getDashboard,
  });
}
