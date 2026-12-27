"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { descricao, Field, FormError } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import userService from "@/services/userService";
import { setItem } from "@/utils/storage";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import axios from "axios";

const loginSchema = z.object({
  email: z
    .string()
    .email({ message: "Digite um e-mail completo, como nome@exemplo.com" }),
  password: z
    .string()
    .min(6, { message: "A senha deve ter pelo menos 6 caracteres" })
    .regex(/[A-Z]/, {
      message: "A senha deve conter pelo menos uma letra maiúscula",
    })
    .regex(/[\W_]/, { message: "A senha deve conter pelo menos um símbolo" }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const [erro, setErro] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setErro("");
    try {
      const response = await userService.login(data.email, data.password);

      setItem("accessToken", response.accessToken);
      setItem("user", response.user);

      toast.success("Você entrou.");

      router.push("/dashboard");
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        const errorTranslations: Record<string, string> = {
          "Incorrect password":
            "E-mail ou senha incorretos. Confira e tente de novo.",
          "User not found":
            "Não há conta com esse e-mail. Confira o endereço ou crie uma conta.",
        };

        const errorMessage =
          errorTranslations[err.response.data.message] ||
          "Não foi possível entrar agora. Tente de novo em instantes.";

        setErro(errorMessage);
      } else {
        setErro("Não foi possível entrar agora. Tente de novo em instantes.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
      <FormError>{erro}</FormError>
      <Field id="email" rotulo="E-mail" erro={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={descricao("email", errors.email?.message)}
          {...register("email")}
        />
      </Field>
      <Field id="password" rotulo="Senha" erro={errors.password?.message}>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={descricao("password", errors.password?.message)}
          {...register("password")}
        />
      </Field>
      <Button
        type="submit"
        className="mt-2 min-h-13 text-lg"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}
