"use client";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useActionState, useState } from "react";
import { signIn } from "./actions";

const inputStyle =
  "h-12 w-full rounded-lg border bg-white pl-11 pr-3 text-base placeholder:text-muted-foreground/75 focus:border-primary focus:outline-2 focus:outline-primary/20 sm:text-sm";
const demoStyle =
  "flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-medium hover:bg-accent focus-visible:outline-primary disabled:opacity-60";

export function LoginForm({ showDemo }: { showDemo: boolean }) {
  const [error, submit, pending] = useActionState(signIn, "");
  const [email, setEmail] = useState("");
  const [visible, setVisible] = useState(false);

  return (
    <form action={submit} className="mt-8" aria-busy={pending}>
      <label htmlFor="email" className="text-sm font-medium">
        Work email
      </label>
      <div className="relative mt-2">
        <Mail
          aria-hidden="true"
          className="absolute top-4 left-4 size-4 text-muted-foreground"
        />
        <input
          className={inputStyle}
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="you@company.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <label htmlFor="password" className="mt-5 block text-sm font-medium">
        Password
      </label>
      <div className="relative mt-2">
        <LockKeyhole
          aria-hidden="true"
          className="absolute top-4 left-4 size-4 text-muted-foreground"
        />
        <input
          className={`${inputStyle} pr-12`}
          id="password"
          name="password"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Your password"
          required
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(!visible)}
          className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:text-foreground"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {error && !pending && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-white hover:bg-primary/90 disabled:cursor-wait disabled:opacity-75"
      >
        {pending ? "Signing in…" : "Sign in"}
        {!pending && <ArrowRight aria-hidden="true" size={17} />}
      </button>

      {showDemo && (
        <>
          <div className="my-5 flex items-center gap-4 text-xs text-muted-foreground before:flex-1 before:border-t before:border-border after:flex-1 after:border-t after:border-border">
            Or try a demo
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="submit"
              name="demo"
              value="manager"
              formNoValidate
              disabled={pending}
              className={demoStyle}
            >
              <UsersRound size={17} aria-hidden="true" /> Manager
            </button>
            <button
              type="submit"
              name="demo"
              value="employee"
              formNoValidate
              disabled={pending}
              className={demoStyle}
            >
              <UserRound size={17} aria-hidden="true" /> Employee
            </button>
          </div>
        </>
      )}
    </form>
  );
}
