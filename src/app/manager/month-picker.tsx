import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Popover } from "radix-ui";
import { useState } from "react";
import { monthLabel } from "@/lib/reviews";

type Props = {
  month: string;
  current: string;
  onChange: (month: string) => void;
};
const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function offsetMonth(month: string, offset: number) {
  const date = new Date(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

export function MonthPicker({ month, current, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(Number(month.slice(0, 4)));
  const currentYear = Number(current.slice(0, 4));
  const arrow =
    "grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-muted disabled:cursor-default disabled:text-foreground/25 disabled:hover:bg-transparent";

  function select(value: string) {
    setOpen(false);
    onChange(value);
  }

  return (
    <div className="flex items-center justify-between rounded-lg border bg-card text-sm font-medium shadow-xs">
      <button
        type="button"
        className={arrow}
        aria-label="Previous month"
        disabled={month === "0001-01"}
        onClick={() => select(offsetMonth(month, -1))}
      >
        <ChevronLeft size={17} />
      </button>
      <Popover.Root
        open={open}
        onOpenChange={(value) => {
          if (value) setYear(Number(month.slice(0, 4)));
          setOpen(value);
        }}
      >
        <Popover.Trigger className="flex h-10 min-w-44 cursor-pointer items-center justify-center gap-2 rounded-lg px-1 hover:bg-muted">
          <CalendarDays aria-hidden className="text-primary" size={17} />
          {monthLabel(month)}
          <ChevronDown
            aria-hidden
            size={14}
            className="text-muted-foreground"
          />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            aria-label="Select review month"
            className="z-20 w-68 rounded-xl border bg-card p-3 shadow-lg"
            sideOffset={8}
            collisionPadding={12}
          >
            <div className="mb-2 flex items-center justify-between font-semibold">
              <button
                type="button"
                className={arrow}
                aria-label="Previous year"
                disabled={year <= 1}
                onClick={() => setYear(year - 1)}
              >
                <ChevronLeft size={17} />
              </button>
              <span aria-live="polite">{year}</span>
              <button
                type="button"
                className={arrow}
                aria-label="Next year"
                disabled={year >= currentYear}
                onClick={() => setYear(year + 1)}
              >
                <ChevronRight size={17} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1 text-sm">
              {months.map((name, index) => {
                const value =
                  String(year).padStart(4, "0") +
                  "-" +
                  String(index + 1).padStart(2, "0");
                return (
                  <button
                    type="button"
                    key={name}
                    aria-pressed={value === month}
                    disabled={value > current}
                    onClick={() => select(value)}
                    className="h-10 cursor-pointer rounded-lg hover:bg-muted disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent aria-pressed:bg-primary aria-pressed:text-white"
                  >
                    {name}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="mt-3 w-full cursor-pointer border-t pt-3 pb-1 text-sm font-medium text-primary hover:underline"
              onClick={() => select(current)}
            >
              Current month
            </button>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      <button
        type="button"
        className={arrow}
        aria-label="Next month"
        disabled={month >= current}
        onClick={() => select(offsetMonth(month, 1))}
      >
        <ChevronRight size={17} />
      </button>
    </div>
  );
}
