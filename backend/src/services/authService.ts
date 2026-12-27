import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { createError } from "../utils/customError";
import { typeError, LoginParams, LoginResponse, RegisterParams, RegisterResponse } from "../types";
import { generateToken } from "../utils/jwt.utils";

const prisma = new PrismaClient();

// Comparado quando o e-mail não existe, para a resposta levar o mesmo tempo.
const FAKE_HASH = bcrypt.hashSync("e-mail sem conta", 10);

const authService = {
  register: async ({ name, email, password }: RegisterParams): Promise<RegisterResponse> => {
    try {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        throw createError("User already registered", 409);
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await prisma.user.create({
        data: { name, email, passwordHash: hashedPassword },
      });

      return { message: "User registered successfully" };
    } catch (error) {
      const customError = error as typeError;
      if (customError.statusCode) throw customError;
      throw createError("Internal error while registering user", 500);
    }
  },

  login: async ({ email, password }: LoginParams): Promise<LoginResponse> => {
    try {
      const user = await prisma.user.findUnique({ where: { email } });
      const isPasswordValid = await bcrypt.compare(password, user?.passwordHash ?? FAKE_HASH);
      if (!user || !isPasswordValid) {
        throw createError("Invalid credentials", 401);
      }

      const accessToken = generateToken({ id: user.id, uuid: user.uuid, email: user.email });

      return {
        message: "Login successful",
        user: {
          uuid: user.uuid,
          name: user.name,
        },
        accessToken,
      };
    } catch (error) {
      console.error("Erro interno ao fazer login:", error);
      const customError = error as typeError;
      if (customError.statusCode) throw customError;
      throw createError("Internal error while logging in", 500);
    }
  },
};

export default authService;
