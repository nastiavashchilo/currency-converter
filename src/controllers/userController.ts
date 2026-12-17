
import { Request, Response } from 'express';
import {
  updateUser as updateUserInDb,
  createUser,
} from '../repositories/userRepository';
import { v4 as uuidv4 } from 'uuid';
import { isValidCurrencu, isValidFavorites } from '../utils/validators';

export const getUser = (req: Request, res: Response) => {
  const user = req.user ?? {
    base_currency: 'USD',
    favorites: [],
  };

  res.json(user);
};

export const updateUser = async (req: Request, res: Response) => {
  const user = req.user;
  const { base_currency, favorites } = req.body;

  if (base_currency !== undefined && !isValidCurrencu(base_currency)) {
    return res.status(400).json({
      error: 'Некорректная базовая валюта',
    });
  }

  if (favorites !== undefined && !isValidFavorites(favorites)) {
    return res.status(400).json({
      error: 'Некорректный список избранного',
    });
  }

  const now = new Date().toISOString();

  if (user) {
    const updatedUser = {
      ...user,
      base_currency: base_currency ?? user.base_currency,
      favorites: favorites ?? user.favorites,
      updated_at: now,
    };

    const savedUser = await updateUserInDb(updatedUser);
    return res.json(savedUser);
  } else {
    const newUser = {
      user_id: uuidv4(),
      base_currency: base_currency ?? 'USD',
      favorites: favorites ?? [],
      created_at: now,
      updated_at: now,
    };

    const savedUser = await createUser(newUser);

    res.cookie('user_id', savedUser.user_id, {
      httpOnly: true,
      sameSite: 'lax',
    });

    return res.json(savedUser);
  }
};
