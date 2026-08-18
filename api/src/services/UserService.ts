import { IUserRepository } from '../repositories/interfaces/IUserRepository.js';
import { IVideoRepository } from '../repositories/interfaces/IVideoRepository.js';
import { User, Video } from '../types/index.js';

export class UserService {
  constructor(
    private userRepo: IUserRepository,
    private videoRepo: IVideoRepository
  ) {}

  async getUserById(idOrUsername: string): Promise<User | null> {
    let user = await this.userRepo.findById(idOrUsername);
    if (!user) {
      user = await this.userRepo.findByUsername(idOrUsername);
    }
    return user;
  }

  async getUserVideos(userId: string): Promise<Video[]> {
    return this.videoRepo.findByCreatorId(userId);
  }
}
