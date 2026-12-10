"use client";

import { eachDayOfInterval, format, min, parseISO, subDays } from "date-fns";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { useRegistrationsPerDay } from "@/hooks/use-participants";
import type { DayCount } from "@/types/participant";

const chartConfig = {
  count: { label: "Registrations", color: "var(--chart-1)" },
} satisfies ChartConfig;

// Always a few days wide, so one busy day isn't a single bar in the middle.
const MIN_DAYS = 14;

// Every day up to the last registration, with 0 on quiet days.
function withEmptyDays(days: DayCount[]) {
  const counts = new Map(days.map(({ day, count }) => [day, count]));
  const first = parseISO(days[0].day);
  const last = parseISO(days[days.length - 1].day);
  const start = min([first, subDays(last, MIN_DAYS - 1)]);
  return eachDayOfInterval({ start, end: last }).map((date) => {
    const count = counts.get(format(date, "yyyy-MM-dd")) ?? 0;
    return { label: format(date, "d MMM"), count };
  });
}

export function RegistrationsChart({ eventId }: { eventId: string }) {
  const { data: days } = useRegistrationsPerDay(eventId);

  if (!days) {
    return <Skeleton className="h-48 rounded-lg" />;
  }
  if (days.length === 0) {
    return null;
  }

  return (
    <ChartContainer config={chartConfig} className="h-48 w-full">
      <BarChart data={withEmptyDays(days)} margin={{ left: -20 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar
          dataKey="count"
          fill="var(--color-count)"
          radius={4}
          maxBarSize={48}
        />
      </BarChart>
    </ChartContainer>
  );
}
