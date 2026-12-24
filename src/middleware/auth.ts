
import { Request, Response, NextFunction } from 'express';
import { findUser } from '../services/userService';

const isUuid = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let userId = req.cookies.user_id;

  if (userId && !isUuid(userId)) {
    userId = null;
  }

  if (userId) {
    const user = await findUser(userId);

    if (user !== null) {
      req.user = user;
    }
  }

  next();
};
