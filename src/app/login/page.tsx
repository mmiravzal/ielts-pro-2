"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { ArrowRight } from "lucide-react";
import { studentLogin, adminLogin, type LoginState } from "./actions";

const initial: LoginState = {};

function SubmitButton({ label, soft = false }: { label: string; soft?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`w-full rounded-full py-3 text-sm font-semibold text-white transition disabled:opacity-60 ${
        soft ? "bg-primary-soft hover:bg-primary" : "bg-primary hover:bg-primary-600"
      }`}
    >
      {pending ? "Signing in…" : label}
    </button>
  );
}

function Field({ name, placeholder, type = "text" }: { name: string; placeholder: string; type?: string }) {
  return (
    <input
      name={name}
      type={type}
      placeholder={placeholder}
      className="w-full border-b border-ink/15 bg-transparent pb-2 pt-1 text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none"
    />
  );
}

export default function LoginPage() {
  const [mode, setMode] = useState<"student" | "admin">("student");
  const [studentState, studentAction] = useFormState(studentLogin, initial);
  const [adminState, adminAction] = useFormState(adminLogin, initial);

  const isStudent = mode === "student";
  const state = isStudent ? studentState : adminState;

  return (
    <main className="flex min-h-screen items-center justify-center bg-white p-4 lg:p-8">
      <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-2">
        {/* Form side */}
        <div className="flex flex-col justify-center px-2 lg:px-10">
          <h1 className="font-display text-5xl font-bold text-primary">Login</h1>
          <p className="mt-2 text-sm text-primary/80">Login via your personal Id</p>

          <form action={isStudent ? studentAction : adminAction} className="mt-10 space-y-6">
            <p className="font-display font-semibold text-primary">{isStudent ? "Student" : "Admin"}</p>

            {isStudent ? (
              <>
                <Field name="fullName" placeholder="Full Name" />
                <Field name="personalId" placeholder="Personal ID" />
              </>
            ) : (
              <>
                <Field name="email" placeholder="Email" type="email" />
                <Field name="password" placeholder="Password" type="password" />
              </>
            )}

            {state.error ? <p className="text-sm text-chart-red">{state.error}</p> : null}

            <SubmitButton label="Next" soft />
          </form>

          <p className="mt-4 text-xs text-ink-muted">
            {isStudent ? "You can find your ID from your teacher!" : "Staff access only."}
          </p>

          <button
            onClick={() => setMode(isStudent ? "admin" : "student")}
            className="mt-10 inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-600"
          >
            {isStudent ? "Admin" : "Student"} <ArrowRight size={16} />
          </button>
        </div>

        {/* Gradient panel */}
        <div className="relative hidden overflow-hidden rounded-card lg:block">
          <div className="absolute inset-0 bg-gradient-to-tr from-black via-primary to-purple-300" />
          <div className="absolute right-6 top-6 rounded-md bg-primary px-3 py-1.5 font-display text-lg font-bold tracking-wide text-white">
            IELTS <span className="align-super text-[10px]">PRO</span>
          </div>
        </div>
      </div>
    </main>
  );
}
