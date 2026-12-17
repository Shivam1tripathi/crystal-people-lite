import { cn } from "cn";
import { CircleCheck, Clock3, Users } from "lucide-react";

export function Summary({
  total,
  completed,
}: {
  total: number;
  completed: number;
}) {
  const percent = total ? Math.round((completed / total) * 100) : 0;
  const stats = [
    {
      label: "Team members",
      value: total,
      Icon: Users,
      tone: "bg-[#eaf1ff] text-[#416aa8]",
    },
    {
      label: "Completed",
      value: completed,
      Icon: CircleCheck,
      tone: "bg-[#dcf5eb] text-primary",
    },
    {
      label: "Pending",
      value: total - completed,
      Icon: Clock3,
      tone: "bg-[#fff1dc] text-[#b16a1b]",
    },
  ];

  return (
    <dl className="mt-6 grid grid-cols-2 gap-3 text-sm sm:gap-4 lg:grid-cols-[1fr_1fr_1fr_1.5fr]">
      {stats.map(({ label, value, Icon, tone }) => (
        <div
          key={label}
          className="relative flex flex-col justify-center gap-1 rounded-2xl border bg-card p-4 shadow-xs sm:min-h-30 sm:pl-22 lg:max-[1120px]:pl-19"
        >
          <dt className="text-xs font-medium text-muted-foreground sm:text-sm">
            <span
              className={cn(
                "absolute top-10 right-3 grid size-8 place-items-center rounded-xl sm:top-1/2 sm:left-6 sm:size-12 lg:max-[1120px]:left-4 lg:max-[1120px]:size-11 sm:-translate-y-1/2",
                tone,
              )}
            >
              <Icon
                className="size-4.5 sm:size-6"
                strokeWidth={1.8}
                aria-hidden
              />
            </span>
            {label}
          </dt>
          <dd className="text-[26px] leading-tight font-semibold tracking-tight sm:text-3xl">
            {value}
          </dd>
        </div>
      ))}
      <div className="overflow-hidden rounded-2xl border border-[#c9e3da] bg-[#e0f2eb] bg-[url('/summit.svg')] bg-size-[60%_auto] bg-position-[right_49%] bg-no-repeat shadow-xs sm:bg-size-[65%_auto]">
        <div className="flex h-full flex-col justify-center gap-1 bg-linear-to-r from-[#e0f2eb] from-43% to-transparent to-82% p-4 sm:pl-6">
          <dt className="text-xs font-medium text-[#225e54] sm:text-sm">
            Completion
          </dt>
          <dd className="text-[26px] leading-tight font-semibold tracking-tight text-[#104c43] sm:text-3xl">
            {percent}%
            <div
              aria-hidden
              className="mt-2 hidden h-1.5 w-2/5 overflow-hidden rounded-full bg-[#bfded3] sm:block"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${percent}%` }}
              />
            </div>
          </dd>
        </div>
      </div>
    </dl>
  );
}
