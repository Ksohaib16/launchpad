import { InfoIcon } from "lucide-react";
import { Alert, AlertTitle } from "@/components/ui/alert";

// A short message, like why someone can't register or check in.
export function Notice({ text }: { text: string }) {
  return (
    <Alert>
      <InfoIcon />
      <AlertTitle>{text}</AlertTitle>
    </Alert>
  );
}
