export function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border bg-card p-3 sm:p-4">
      <span className="text-xs text-muted-foreground sm:text-sm">{label}</span>
      <span className="text-2xl font-semibold tabular-nums sm:text-3xl">
        {value}
      </span>
    </div>
  );
}
