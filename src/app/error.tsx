"use client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto max-w-lg p-8">
      <h1 className="text-2xl font-semibold">
        We couldn’t load your workspace
      </h1>
      <p className="mt-3 text-muted-foreground">
        Check your connection and try again.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 cursor-pointer rounded-lg bg-primary px-5 py-3 text-white"
      >
        Try again
      </button>
    </main>
  );
}
