import "./config";
import express from "express";
import cors from "cors";
import authRouter from "./routes/authRoutes";
import userRouter from "./routes/userRoutes";
import transactionRouter from "./routes/transactionRoutes";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";

const PORT = process.env.PORT || 3001;

const app = express();

// Atrás de um proxy, diz quantos saltos confiar para achar o IP de quem chama.
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://financas-faceis.vercel.app",
      // Outros endereços do front, separados por vírgula.
      ...(process.env.CORS_ORIGIN?.split(",") ?? []),
    ],
    methods: "*",
    allowedHeaders: "*",
  }),
);

app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/transactions", transactionRouter);

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "FinançasFáceis API",
      version: "1.0.0",
      description: "Documentação da API do FinançasFáceis",
    },
    servers: [
      {
        url: "http://localhost:3001/api",
        description: "Servidor local",
      },
      {
        url: "https://financasfaceis-backend.onrender.com/api",
        description: "Servidor Render",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./src/routes/*.ts"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.listen(PORT, () => {
  console.log(`Servidor rodando: http://localhost:${PORT}`);
});
