export interface Rating {
  id: string;
  videoId: string;
  userId: string;
  stars: number; // 1 to 5
  createdAt: string;
}

export interface RatingStats {
  average: number;
  count: number;
  userRating?: number;
}

export interface CreateRatingDTO {
  videoId: string;
  stars: number;
}
