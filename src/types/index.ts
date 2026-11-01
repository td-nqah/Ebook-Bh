export type UserRole = 'admin' | 'user';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  role: UserRole;
  is_banned: boolean;
  created_at: string;
}

export interface Genre {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export type StoryStatus = 'ongoing' | 'completed';

export interface Story {
  id: string;
  title: string;
  slug: string;
  cover_image: string;
  author: string;
  description: string;
  status: StoryStatus;
  is_exclusive: boolean;
  views: number;
  rating_avg: number;
  rating_count: number;
  is_hidden: boolean;
  genres: Genre[];
  created_at: string;
  updated_at: string;
  latest_chapters?: ChapterSummary[];
}

export interface ChapterSummary {
  id: string;
  chapter_number: number;
  title: string;
  created_at: string;
}

export interface Chapter {
  id: string;
  story_id: string;
  chapter_number: number;
  title: string;
  content: string;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface Follow {
  id: string;
  user_id: string;
  story_id: string;
  created_at: string;
  story?: Story;
}

export interface ReadingHistoryItem {
  id: string;
  user_id: string;
  story_id: string;
  chapter_id: string;
  chapter_number: number;
  updated_at: string;
  story?: Story;
  chapter_title?: string;
}

export interface Comment {
  id: string;
  user_id: string;
  story_id: string;
  chapter_id?: string | null;
  content: string;
  created_at: string;
  user: {
    id: string;
    full_name: string;
    avatar_url?: string;
    role: UserRole;
  };
  story_title?: string;
  story_slug?: string;
  chapter_number?: number;
}

export interface Rating {
  id: string;
  user_id: string;
  story_id: string;
  score: number;
  review?: string;
  created_at: string;
  user?: {
    full_name: string;
    avatar_url?: string;
  };
}

export interface ReaderSettings {
  fontSize: number; // in px e.g. 18
  fontFamily: 'sans' | 'serif' | 'mono';
  lineHeight: number; // 1.5, 1.8, 2.0
  theme: 'dark' | 'light' | 'sepia' | 'oled';
}
