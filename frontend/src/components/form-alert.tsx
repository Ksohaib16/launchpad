import { Alert, AlertDescription } from "@/components/ui/alert";

export function FormAlert({ message }: { message?: React.ReactNode }) {
  if (!message) {
    return null;
  }
  return (
    <Alert variant="destructive">
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
