"use client";

import { cn } from "cn";
import { Tabs as RadixTabs } from "radix-ui";
import type { ComponentProps } from "react";

export function Tabs({
  className,
  ...props
}: ComponentProps<typeof RadixTabs.Root>) {
  return (
    <RadixTabs.Root
      className={cn(
        "flex flex-col gap-2 data-[orientation=vertical]:flex-row",
        className,
      )}
      {...props}
    />
  );
}

export function TabsList({
  className,
  ...props
}: ComponentProps<typeof RadixTabs.List>) {
  return (
    <RadixTabs.List
      className={cn(
        "inline-flex h-12 w-full items-center rounded-lg bg-muted p-1",
        "data-[orientation=vertical]:h-auto data-[orientation=vertical]:w-fit data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  ...props
}: ComponentProps<typeof RadixTabs.Trigger>) {
  return (
    <RadixTabs.Trigger
      className={cn(
        "inline-flex h-full flex-1 cursor-pointer items-center justify-center gap-2 rounded-md px-2 py-1",
        "text-sm font-medium whitespace-nowrap text-foreground/60 transition-colors [&_svg]:size-4",
        "hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
        "data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-sm",
        "disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ...props
}: ComponentProps<typeof RadixTabs.Content>) {
  return (
    <RadixTabs.Content
      className={cn("flex-1 focus-visible:outline-ring", className)}
      {...props}
    />
  );
}
