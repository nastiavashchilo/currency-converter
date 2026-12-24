import { User } from '../types';
import { getUserById } from '../repositories/userRepository';

export const findUser = async (
  userId: string
): Promise<User | null> => {
  return await getUserById(userId);
};