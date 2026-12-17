import Image from "next/image";

export function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <Image src="/icon.svg" width={29} height={32} alt="" unoptimized />
      <span className="text-xl font-semibold tracking-tight sm:text-[22px]">
        Crystal People
      </span>
      <span className="rounded-md border border-primary/20 bg-white/50 px-2 py-0.5 text-xs font-medium text-primary">
        Lite
      </span>
    </div>
  );
}
