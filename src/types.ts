// Mimicking MongoDB Schemas
export enum UserRole {
  VISITOR = 'visitor',
  USER = 'user',
  FILMMAKER = 'filmmaker',
  ADMIN = 'admin'
}

export enum FilmStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  isPublic?: boolean;
  socialLinks?: {
    instagram?: string;
    imdb?: string;
    website?: string;
    twitter?: string;
  };
  curatedFilmIds?: string[]; // IDs of films recommended by this director
  watchlist?: string[]; // IDs of films saved by the user
}

export interface IDirector {
  _id: string;
  name: string;
  bio: string;
  photoUrl: string;
  socialLinks?: {
    website?: string;
    twitter?: string;
    instagram?: string;
  };
  verified: boolean;
}

export interface IFilm {
  _id: string;
  userId?: string;
  title: string;
  director: string;
  directorId: string | IDirector; // Can be string or populated object
  synopsis: string;
  year: number;
  duration: number; // minutes
  genre: string[];
  vimeoId: string; // The ID for the unlisted embed
  trailerId?: string; // Optional ID for the trailer
  thumbnailUrl: string;
  status: FilmStatus;
  views: number;
  featured?: boolean;
  createdAt: string;
  country?: string;
  language?: string;
  
  // New Metadata
  type: 'film' | 'workshop';
  subtitles?: string[]; // e.g. ['English', 'Spanish']
  screengrabs?: string[]; // Array of image URLs
  
  // Cinematic Features
  heroVideoUrl?: string; // High quality muted auto-play background loop
  videoSnippetUrl?: string; // 5-second muted loop for hover stat
}

export interface IScreening {
  _id: string;
  filmId: string;
  filmTitle: string;
  venue: string;
  city: string;
  date: string;
  price: number;
  totalSeats: number;
  bookedSeats: number;
  thumbnailUrl: string;
  status: FilmStatus;
  hostId?: string;
}

export interface ITicket {
  _id: string;
  screeningId: string;
  filmTitle?: string; // Hydrated for UI
  venue?: string;     // Hydrated for UI
  date?: string;      // Hydrated for UI
  userId: string;
  seats: number;
  totalAmount: number;
  status: 'confirmed' | 'cancelled';
}

export interface IDonation {
  _id: string;
  filmId: string;
  userId: string; // or 'anonymous'
  amount: number;
  message?: string;
  createdAt: string;
  filmTitle?: string; // Hydrated for UI
}

export interface IReviewComment {
  _id: string;
  userId: string;
  userName: string;
  content: string;
  date: string;
}

export interface IReview {
  _id: string;
  filmId: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  content: string;
  date: string;
  helpfulCount: number;
  likesCount?: number;
  likedByUserId?: string[];
  comments?: IReviewComment[];
  filmTitle?: string; // Hydrated for UI
}

export interface ICollection {
  _id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  filmCount: number;
  slug: string;
}

// For Auth Context
export interface AuthState {
  user: IUser | null;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}