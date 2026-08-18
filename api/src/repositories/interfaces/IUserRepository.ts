import { User } from '../../types/index.js';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  create(user: User): Promise<User>;
  update(id: string, partialUser: Partial<User>): Promise<User>;
}
