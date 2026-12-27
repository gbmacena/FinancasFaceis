import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { RegisterForm } from "@/components/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthShell
      titulo="Criar conta"
      rodape={
        <>
          Já tem conta?{" "}
          <Link href="/login" className="elo inline-flex min-h-11 items-center">
            Entrar
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
