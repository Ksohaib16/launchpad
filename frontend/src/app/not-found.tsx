import { StatusPage } from "@/components/status-page";

// Shown for any URL that doesn't match a page.
export default function NotFound() {
  return (
    <StatusPage
      title="Page not found"
      description="This page doesn't exist or has moved."
    />
  );
}
