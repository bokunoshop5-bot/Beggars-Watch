export interface CastMember {
  name: string;
  role: string;
  imageUrl: string;
  bio?: string;
}

export type DownloadStatus = 'downloading' | 'paused' | 'completed' | 'queued';

export interface DownloadTask {
  movieId: string;
  movieTitle: string;
  moviePoster: string;
  quality: 'SD' | 'HD' | '4K';
  progress: number;
  status: DownloadStatus;
  size: string;
  downloadedAt?: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatarUrl: string;
  color: string;
  myList: Movie[];
  recentlyWatched: string[];
  watchHistory: Record<string, number>;
  downloadTasks: DownloadTask[];
}

export interface Movie {
  id: string;
  title: string;
  description: string;
  rating: number;
  year: number;
  duration: string;
  genre: string[];
  backdropUrl: string;
  posterUrl: string;
  trailerUrl?: string;
  subtitles: string[];
  audio: string[];
  video: string[];
  cast: CastMember[];
}

export interface MovieCategory {
  title: string;
  movies: Movie[];
}
