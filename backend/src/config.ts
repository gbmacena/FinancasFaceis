import dotenv from "dotenv";

dotenv.config();

const missing = ["DATABASE_URL", "JWT_SECRET"].filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error(`Variáveis de ambiente faltando: ${missing.join(", ")}. Veja o .env.example.`);
  process.exit(1);
}

export const JWT_SECRET = process.env.JWT_SECRET as string;
