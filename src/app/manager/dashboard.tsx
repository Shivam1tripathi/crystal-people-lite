"use client";

import { cn } from "cn";
import { Check, ChevronDown, ListFilter, Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { EmployeeTable, type Selection } from "./employee-table";
import { MonthPicker } from "./month-picker";
import { ReviewDialog } from "./review-dialog";
import { type Employee, monthLabel, validMonth } from "@/lib/reviews";
import { Summary } from "./summary";

type Props = { employees: Employee[]; current: string };
const filters = ["All employees", "Pending", "Completed"] as const;
const colors = [
  "bg-[#dff1ec] text-[#227460]",
  "bg-[#ebe7fc] text-[#7253a0]",
  "bg-[#ffeada] text-[#a0562a]",
  "bg-[#deedfd] text-[#365d98]",
  "bg-[#f8e3eb] text-[#994467]",
  "bg-[#ebefda] text-[#5d702d]",
];

export function Dashboard({ employees, current }: Props) {
  const requested = useSearchParams().get("month");
  const month = validMonth(requested, current) ? requested : current;
  const [filter, setFilter] =
    useState<(typeof filters)[number]>("All employees");
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("");
  const [selection, setSelection] = useState<Selection | null>(null);
  const [notice, setNotice] = useState("");
  const opener = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(timeout);
  }, [notice]);

  const departments = Array.from(
    new Set(employees.map((e) => e.department)),
  ).sort();
  const rows = employees.map((employee, index) => ({
    employee,
    color: colors[index % colors.length],
    review: employee.reviews.find((r) => r.review_month === `${month}-01`),
  }));
  const completed = rows.filter((row) => row.review).length;
  const search = query.trim().toLowerCase();
  const visible = rows.filter(({ employee, review }) => {
    if (filter === "Completed" && !review) return false;
    if (filter === "Pending" && review) return false;
    if (department && department !== employee.department) return false;
    return [
      employee.name,
      employee.designation,
      employee.department,
      employee.email,
    ].some((field) => field.toLowerCase().includes(search));
  });

  function open(
    button: HTMLButtonElement,
    employee: Employee,
    mode: Selection["mode"],
  ) {
    opener.current = button;
    setSelection({ employee, mode });
  }

  function close(saved = false) {
    if (saved)
      setNotice(
        `Review submitted for ${selection?.employee.name} · ${monthLabel(month)}`,
      );
    setSelection(null);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }

  function resetFilters() {
    setQuery("");
    setDepartment("");
    setFilter("All employees");
  }

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-[28px] font-semibold tracking-tight sm:text-[32px]">
          Team reviews
        </h1>
        <MonthPicker
          current={current}
          month={month}
          onChange={(value) => {
            window.history.replaceState(null, "", `/manager?month=${value}`);
          }}
        />
      </div>

      <Summary total={rows.length} completed={completed} />

      <section
        className="mt-6 overflow-hidden rounded-2xl border bg-card shadow-xs"
        aria-label="Team members"
      >
        <div className="flex flex-col-reverse justify-between gap-2 border-b px-4 pt-4 sm:px-6 lg:flex-row lg:items-center lg:gap-4 lg:pt-0">
          <div className="flex justify-between gap-1 sm:justify-start sm:gap-6">
            {filters.map((status) => (
              <button
                type="button"
                key={status}
                aria-pressed={filter === status}
                onClick={() => setFilter(status)}
                className="flex h-12 cursor-pointer items-center gap-2 border-b-2 border-transparent text-[13px] font-medium text-muted-foreground hover:text-primary aria-pressed:border-primary aria-pressed:text-primary sm:text-sm lg:h-[76px]"
              >
                {status}
              </button>
            ))}
          </div>
          <div className="flex min-w-0 gap-2.5">
            <label className="flex h-10 min-w-0 grow items-center gap-2.5 rounded-lg border px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
              <Search
                size={17}
                className="shrink-0 text-muted-foreground"
                aria-hidden
              />
              <input
                type="search"
                placeholder="Search employees"
                aria-label="Search employees"
                className="min-w-0 grow outline-none max-[360px]:text-sm placeholder:text-muted-foreground/80 sm:text-sm lg:w-48"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <label
              className={cn(
                "relative flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium hover:bg-muted focus-within:ring-2 focus-within:ring-primary",
                department && "border-primary/40 bg-accent text-primary",
              )}
              title={department || "All departments"}
            >
              <ListFilter size={17} aria-hidden />
              <span aria-hidden className="hidden sm:inline">
                {department || "Department"}
              </span>
              <ChevronDown size={14} aria-hidden className="hidden sm:inline" />
              <select
                className="absolute inset-0 size-full cursor-pointer opacity-0"
                aria-label="Filter by department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                <option value="">All departments</option>
                {departments.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {department && (
          <button
            type="button"
            className="mx-4 mt-3 flex cursor-pointer items-center gap-2 rounded-full bg-accent px-3 py-1 text-sm text-primary sm:hidden"
            onClick={() => setDepartment("")}
          >
            {department} <X size={14} aria-label="Clear department" />
          </button>
        )}

        <EmployeeTable rows={visible} open={open} />

        {!visible.length && (
          <div className="px-4 py-14 text-center text-sm">
            <p className="font-medium">
              {!rows.length
                ? "No employees on the team yet."
                : search || department
                  ? "No employees match your filters."
                  : filter === "Pending"
                    ? "All reviews are complete for this month."
                    : "No reviews submitted this month."}
            </p>
            {rows.length > 0 && (
              <button
                type="button"
                className="mt-3 cursor-pointer font-medium text-primary underline"
                onClick={resetFilters}
              >
                Show all employees
              </button>
            )}
          </div>
        )}
        {visible.length > 0 && (
          <p
            className="border-t px-6 py-4 text-[13px] text-muted-foreground"
            aria-live="polite"
          >
            Showing {visible.length} of {rows.length} employees
          </p>
        )}
      </section>

      {selection && (
        <ReviewDialog
          {...selection}
          month={month}
          onClose={close}
          saved={
            rows.find((row) => row.employee.id === selection.employee.id)
              ?.review
          }
        />
      )}
      {notice && (
        <div
          role="status"
          className="fixed right-4 bottom-5 left-4 z-20 flex items-center gap-2 rounded-xl bg-[#104c43] px-4 py-3 text-sm text-white shadow-lg sm:right-8 sm:left-auto"
        >
          <Check size={18} aria-hidden /> {notice}
          <button
            type="button"
            aria-label="Dismiss"
            className="ml-2 cursor-pointer p-1"
            onClick={() => setNotice("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}
