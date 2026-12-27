import Link from "next/link";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <AuthShell
      titulo="Entrar"
      rodape={
        <>
          Ainda não tem conta?{" "}
          <Link
            href="/register"
            className="elo inline-flex min-h-11 items-center"
          >
            Criar conta grátis
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
