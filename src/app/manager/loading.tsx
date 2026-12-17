import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-3 py-24 text-sm text-muted-foreground"
    >
      <LoaderCircle
        aria-hidden
        size={18}
        className="animate-spin text-primary"
      />
      Loading team reviews…
    </p>
  );
}
