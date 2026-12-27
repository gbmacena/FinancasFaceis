import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config";

const JWT_EXPIRATION = "2h";

export const generateToken = (payload: object): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRATION });
};
