"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { descricao, Field, FormError } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import axios from "axios";
import { useRouter } from "next/navigation";
import userService from "@/services/userService";
import { toast } from "sonner";

const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, { message: "O nome deve ter pelo menos 2 caracteres" }),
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
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const [erro, setErro] = useState("");
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setErro("");
    try {
      await userService.register(data.name, data.email, data.password);

      toast.success("Conta criada. Agora entre com seu e-mail e senha.");

      router.push("/login");
    } catch (err: unknown) {
      const errorTranslations: Record<string, string> = {
        "User already registered":
          "Já existe uma conta com esse e-mail. Entre com ela ou use outro endereço.",
        "Too many attempts":
          "Muitas tentativas. Espere 15 minutos e tente de novo.",
      };
      const mensagem = axios.isAxiosError(err) && err.response?.data?.message;

      setErro(
        errorTranslations[mensagem] ||
          "Não foi possível criar a conta agora. Tente de novo em instantes.",
      );
    }
  };

  const dicaDaSenha =
    "Pelo menos 6 caracteres, com uma maiúscula e um símbolo.";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
      <FormError>{erro}</FormError>
      <Field id="name" rotulo="Nome" erro={errors.name?.message}>
        <Input
          id="name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={descricao("name", errors.name?.message)}
          {...register("name")}
        />
      </Field>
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
      <Field
        id="password"
        rotulo="Senha"
        dica={dicaDaSenha}
        erro={errors.password?.message}
      >
        <PasswordInput
          id="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={descricao(
            "password",
            errors.password?.message,
            dicaDaSenha,
          )}
          {...register("password")}
        />
      </Field>
      <Field
        id="confirmPassword"
        rotulo="Repita a senha"
        erro={errors.confirmPassword?.message}
      >
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.confirmPassword)}
          aria-describedby={descricao(
            "confirmPassword",
            errors.confirmPassword?.message,
          )}
          {...register("confirmPassword")}
        />
      </Field>
      <Button
        type="submit"
        className="mt-2 min-h-13 text-lg"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Criando conta…" : "Criar conta grátis"}
      </Button>
    </form>
  );
}
