import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { signOut } from "@/app/actions";
import { initials } from "@/lib/reviews";
import { Brand } from "./brand";

type WorkspaceProps = {
  profile: { name: string; designation: string; department: string };
  children: ReactNode;
};

export function Workspace({ profile, children }: WorkspaceProps) {
  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-2 px-4 sm:px-8">
          <Brand />
          <div className="flex items-center gap-4 text-sm sm:gap-6">
            <div className="hidden items-center gap-3 min-[380px]:flex">
              <span
                className="grid size-9 place-items-center rounded-full bg-primary text-xs font-semibold text-white"
                title={profile.name}
              >
                {initials(profile.name)}
              </span>
              <div className="max-sm:sr-only">
                <p className="font-semibold">{profile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {profile.designation}
                  <span className="hidden md:inline">
                    {" "}
                    · {profile.department}
                  </span>
                </p>
              </div>
            </div>
            <form action={signOut} className="sm:border-l sm:pl-5">
              <button
                type="submit"
                title="Sign out"
                className="flex min-h-10 min-w-9 cursor-pointer items-center justify-center gap-2 rounded-md font-medium text-muted-foreground hover:text-primary"
              >
                <LogOut size={17} aria-hidden />
                <span className="max-sm:sr-only">Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-9">
        {children}
      </main>
    </>
  );
}
