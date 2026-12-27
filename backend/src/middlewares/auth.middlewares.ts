import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET as string;

export interface AuthenticatedRequest extends Request {
  userId?: number;
  userUuid?: string;
}

const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    res.status(401).json({ error: "Token não fornecido" });
    return;
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    res.status(401).json({ error: "Token não fornecido" });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    const payload = decoded as JwtPayload | undefined;
    if (err || !payload?.id || !payload.uuid) {
      res.status(401).json({ error: "Token inválido" });
      return;
    }

    req.userId = payload.id;
    req.userUuid = payload.uuid;
    next();
  });
};

/** Para `router.param("userId")`: o usuário da rota tem que ser o do token. */
export const requireOwner = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
  userId: string,
): void => {
  if (userId !== req.userUuid) {
    res.status(403).json({ message: "Access denied" });
    return;
  }
  next();
};

export default authMiddleware;
