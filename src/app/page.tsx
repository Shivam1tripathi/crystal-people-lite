import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { currentAccount } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function Home() {
  const account = await currentAccount();
  if (account) redirect(`/${account.profile.role}`);

  const showDemo = Boolean(
    process.env.DEMO_MANAGER_PASSWORD && process.env.DEMO_EMPLOYEE01_PASSWORD,
  );

  return (
    <main className="flex min-h-svh items-center justify-center p-4 sm:p-8">
      <section
        aria-labelledby="page-title"
        className="grid w-full max-w-lg overflow-hidden rounded-3xl border bg-card shadow-[0_18px_60px_-26px_#183f3530] md:max-w-[980px] md:grid-cols-[44%_1fr]"
      >
        <div className="h-40 bg-[#d9efe9] bg-[url('/summit.svg')] bg-cover bg-[center_31%] sm:h-48 md:h-full md:bg-center">
          <div className="p-5 pb-9 max-md:bg-linear-to-b max-md:from-[#d6efe8] max-md:via-[#e2f1e6]/95 max-md:to-transparent md:p-9">
            <Brand />
          </div>
        </div>
        <div className="px-6 py-8 sm:p-10 lg:p-14">
          <h1
            id="page-title"
            className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl"
          >
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Sign in for monthly check-ins.
          </p>
          <LoginForm showDemo={showDemo} />
        </div>
      </section>
    </main>
  );
}
