// A sample ticket for the home page. It's a picture, not real data.

// 1 = dark square. A made-up pattern that looks like a QR code.
const QR_ROWS = [
  "1110101",
  "1010011",
  "1110110",
  "0001010",
  "1101111",
  "0110001",
  "1011101",
];

function FakeQrCode() {
  return (
    <div className="grid grid-cols-7 gap-0.5">
      {QR_ROWS.join("")
        .split("")
        .map((cell, index) => (
          <span
            key={index}
            className={cell === "1" ? "size-2.5 bg-foreground" : "size-2.5"}
          />
        ))}
    </div>
  );
}

export function TicketPreview() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-sm">
      <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border bg-muted" />
      <div className="relative rounded-2xl border bg-card shadow-sm">
        <div className="space-y-1 p-6">
          <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
            Hackathon · Bengaluru
          </p>
          <p className="text-2xl font-semibold tracking-tight">TechMeetup</p>
          <p className="text-sm text-muted-foreground">
            Sat, 16 Jan · 10:00 AM
          </p>
        </div>
        <div className="space-y-2 px-6 pb-6">
          <div className="flex justify-between text-sm">
            <span>Student Pass</span>
            <span className="text-muted-foreground">142 of 200 taken</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted">
            <div className="h-full w-[71%] rounded-full bg-primary" />
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-dashed p-6">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Registration ID</p>
            <p className="font-mono text-lg font-medium">K7QM-29XD</p>
          </div>
          <FakeQrCode />
        </div>
      </div>
    </div>
  );
}
