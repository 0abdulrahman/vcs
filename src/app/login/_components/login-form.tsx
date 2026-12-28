"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import useLogin from "../_hooks/use-login";
import { Loader2 } from "lucide-react";
import { LoginValues } from "@/features/auth/types/auth";
import { loginSchema } from "@/features/auth/schemas/login.schema";
import { signIn } from "next-auth/react";

export default function LoginForm() {
  const { isPending, mutate: login, error } = useLogin();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<LoginValues> = (values) => {
    login(values);
  };

  return (
    // method="post" keeps the password out of the URL if the form is submitted before hydration
    <>
      <form method="post" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Controller
            name="username"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Username</FieldLabel>
                <Input {...field} id={field.name} autoComplete="username" aria-invalid={fieldState.invalid} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                <Input {...field} id={field.name} type="password" autoComplete="current-password" aria-invalid={fieldState.invalid} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Button type="submit" disabled={isPending}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Log in"}
          </Button>
        </FieldGroup>

        {error && <p className="text-red-500 text-sm mt-2 text-center w-full">{error.message}</p>}
      </form>

      <Button variant="outline" onClick={() => signIn("google")} className="mt-4 w-full">
        Login with Google
      </Button>
    </>
  );
}
