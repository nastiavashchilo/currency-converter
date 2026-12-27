
import { Request, Response } from 'express';
import {
  updateUser as updateUserInDb,
  createUser,
} from '../repositories/userRepository';
import { randomUUID } from 'node:crypto';
import {
  isValidCurrencu,
  isValidFavorites,
} from '../utils/validators';

export const getUser = (req: Request, res: Response) => {
  const user = req.user ?? {
    base_currency: 'USD',
    favorites: [],
  };

  res.json(user);
};

export const updateUser = async (req: Request, res: Response) => {
  const user = req.user;
  const body = req.body ?? {};
  const { base_currency, favorites } = body;

  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).length === 0
  ) {
    return res.status(400).json({
      error: 'Тело запроса не должно быть пустым',
    });
  }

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
  }

  const newUser = {
    user_id: randomUUID(),
    base_currency: base_currency ?? 'USD',
    favorites: favorites ?? [],
    created_at: now,
    updated_at: now,
  };

  const savedUser = await createUser(newUser);

  res.cookie('user_id', savedUser.user_id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_INSECURE !== '1',
    maxAge: 365 * 24 * 60 * 60 * 1000,
  });

  return res.json(savedUser);
};
