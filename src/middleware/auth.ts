import { Request, Response, NextFunction } from 'express';
import { validate as isUuid } from 'uuid';
import { findUser } from '../services/userService';

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let userId = req.cookies.user_id;

  if (userId && !isUuid(userId)) {
    userId = null;
  }
  
  if(userId){
    const user = await findUser(userId)
    if (user !== null) {
      req.user = user
    }

}
  next();
};
