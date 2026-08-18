import { IUserRepository } from '../interfaces/IUserRepository.js';
import { User } from '../../types/index.js';
import { getCosmosContainer } from './cosmosClient.js';
import { config } from '../../config/env.js';

export class CosmosUserRepository implements IUserRepository {
  private get container() {
    return getCosmosContainer(config.cosmos.containers.users);
  }

  async findById(id: string): Promise<User | null> {
    const { resources } = await this.container.items
      .query<User>({
        query: 'SELECT * FROM c WHERE c.id = @id',
        parameters: [{ name: '@id', value: id }],
      })
      .fetchAll();
    return resources[0] || null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const { resources } = await this.container.items
      .query<User>({
        query: 'SELECT * FROM c WHERE LOWER(c.username) = LOWER(@username)',
        parameters: [{ name: '@username', value: username }],
      })
      .fetchAll();
    return resources[0] || null;
  }

  async create(user: User): Promise<User> {
    const { resource } = await this.container.items.create(user);
    return resource as unknown as User;
  }

  async update(id: string, partialUser: Partial<User>): Promise<User> {
    const existing = await this.findById(id);
    if (!existing) throw new Error(`User ${id} not found`);

    const updated = { ...existing, ...partialUser, updatedAt: new Date().toISOString() };
    const { resource } = await this.container.item(id, existing.role).replace(updated);
    return resource as unknown as User;
  }
}
