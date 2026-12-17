import { cn } from "cn";
import { ArrowDown, ArrowUp, History, PenLine, Star } from "lucide-react";
import { useState } from "react";
import { average, type Employee, initials, type Review } from "@/lib/reviews";

export type Selection = {
  employee: Employee;
  mode: "write" | "view" | "history";
};

type Props = {
  rows: { employee: Employee; review?: Review; color: string }[];
  open: (
    button: HTMLButtonElement,
    employee: Employee,
    mode: Selection["mode"],
  ) => void;
};

export function EmployeeTable({ rows, open }: Props) {
  const [descending, setDescending] = useState(false);
  const sorted = descending ? [...rows].reverse() : rows;
  return (
    <table className="w-full text-left text-sm max-md:block">
      <thead className="bg-[#f6f9f8] text-[13px] text-muted-foreground max-md:sr-only">
        <tr className="border-b [&_th]:h-11 [&_th]:px-3 [&_th]:font-medium">
          <th
            scope="col"
            aria-label="Employee"
            aria-sort={descending ? "descending" : "ascending"}
            className="w-[30%] pl-6!"
          >
            <button
              type="button"
              onClick={() => setDescending(!descending)}
              className="flex h-10 cursor-pointer items-center gap-1.5 hover:text-primary max-md:hidden"
            >
              Employee
              {descending ? (
                <ArrowDown size={14} aria-hidden />
              ) : (
                <ArrowUp size={14} aria-hidden />
              )}
            </button>
          </th>
          <th scope="col" className="w-[20%] max-[900px]:hidden">
            Department
          </th>
          <th scope="col">Status</th>
          <th scope="col" className="whitespace-nowrap">
            Avg. score
          </th>
          <th scope="col" className="pr-6! text-right">
            Actions
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border/80 max-md:block">
        {sorted.map(({ employee, color, review }) => (
          <tr
            key={employee.id}
            className="transition-colors hover:bg-[#f9fbfa] max-md:grid max-md:grid-cols-[1fr_auto] max-md:items-center max-md:gap-x-2 max-md:gap-y-3 max-md:p-4 md:[&_td]:px-3 md:[&_td]:py-4"
          >
            <td className="min-w-0 md:pl-6!">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-semibold max-[360px]:hidden",
                    color,
                  )}
                >
                  {initials(employee.name)}
                </span>
                <div className="min-w-0 wrap-anywhere">
                  <p className="font-semibold">{employee.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">
                    {employee.designation}
                    <span className="block min-[900px]:hidden">
                      {employee.department}
                    </span>
                  </p>
                </div>
              </div>
            </td>
            <td className="text-muted-foreground max-[900px]:hidden">
              {employee.department}
            </td>
            <td className="max-md:justify-self-end">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                  review
                    ? "bg-[#e4f6ee] text-[#177353]"
                    : "bg-[#fff2db] text-[#96550d]",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-1.5 rounded-full",
                    review ? "bg-[#269769]" : "bg-[#e4962e]",
                  )}
                />
                {review ? "Completed" : "Pending"}
              </span>
            </td>
            <td className="whitespace-nowrap tabular-nums max-md:col-start-1 max-md:row-start-2 max-md:justify-self-start">
              {review ? (
                <div className="flex items-center gap-1.5 font-semibold">
                  <Star
                    aria-hidden
                    size={15}
                    className="fill-[#f4b54b] text-[#f4b54b]"
                  />
                  {average(review)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    / 5
                  </span>
                </div>
              ) : (
                <span className="text-muted-foreground max-md:invisible">
                  —
                </span>
              )}
            </td>
            <td className="max-md:col-span-full max-md:row-start-2 max-md:justify-self-end md:pr-6!">
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={(e) =>
                    open(e.currentTarget, employee, review ? "view" : "write")
                  }
                  className={cn(
                    "flex h-9 w-30 cursor-pointer items-center justify-center gap-2 rounded-lg border text-[13px] font-medium transition-colors",
                    review
                      ? "bg-card hover:border-primary/40 hover:text-primary"
                      : "border-primary bg-primary text-white hover:bg-[#0b574c]",
                  )}
                >
                  {!review && <PenLine aria-hidden size={14} />}
                  {review ? "View review" : "Write review"}
                </button>
                <button
                  type="button"
                  title="Review history"
                  aria-label={`Review history for ${employee.name}`}
                  onClick={(e) => open(e.currentTarget, employee, "history")}
                  className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-primary"
                >
                  <History size={18} />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
