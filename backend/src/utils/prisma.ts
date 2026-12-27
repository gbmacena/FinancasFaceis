import "../config";
import { PrismaClient } from "@prisma/client";

/** Um só para a API inteira: cada PrismaClient abre o próprio grupo de conexões. */
export const prisma = new PrismaClient();
