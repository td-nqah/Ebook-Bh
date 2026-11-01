import { 
  Story, 
  Chapter, 
  Genre, 
  Comment, 
  Rating, 
  Follow, 
  ReadingHistoryItem, 
  Profile, 
  UserRole 
} from '@/types';
import { 
  DEMO_STORIES, 
  DEMO_CHAPTERS, 
  DEMO_GENRES, 
  DEMO_COMMENTS, 
  DEMO_USERS 
} from './seed-data';
import { slugify } from './utils';

// In-memory / LocalStorage cache storage keys
const STORAGE_KEYS = {
  STORIES: 'ebook_stories_v1',
  CHAPTERS: 'ebook_chapters_v1',
  GENRES: 'ebook_genres_v1',
  COMMENTS: 'ebook_comments_v1',
  USERS: 'ebook_users_v1',
  FOLLOWS: 'ebook_follows_v1',
  HISTORY: 'ebook_history_v1',
  RATINGS: 'ebook_ratings_v1',
};

// Helper for client-side storage persistence
function getStoredItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setStoredItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage set failed', e);
  }
}

class DataService {
  private stories: Story[] = [...DEMO_STORIES];
  private chapters: Chapter[] = [...DEMO_CHAPTERS];
  private genres: Genre[] = [...DEMO_GENRES];
  private comments: Comment[] = [...DEMO_COMMENTS];
  private users: Profile[] = [...DEMO_USERS];
  private follows: Follow[] = [];
  private history: ReadingHistoryItem[] = [];
  private ratings: Rating[] = [];

  constructor() {
    this.initFromStorage();
  }

  private initFromStorage() {
    if (typeof window !== 'undefined') {
      this.stories = getStoredItem(STORAGE_KEYS.STORIES, DEMO_STORIES);
      this.chapters = getStoredItem(STORAGE_KEYS.CHAPTERS, DEMO_CHAPTERS);
      this.genres = getStoredItem(STORAGE_KEYS.GENRES, DEMO_GENRES);
      this.comments = getStoredItem(STORAGE_KEYS.COMMENTS, DEMO_COMMENTS);
      this.users = getStoredItem(STORAGE_KEYS.USERS, DEMO_USERS);
      this.follows = getStoredItem(STORAGE_KEYS.FOLLOWS, []);
      this.history = getStoredItem(STORAGE_KEYS.HISTORY, []);
      this.ratings = getStoredItem(STORAGE_KEYS.RATINGS, []);
    }
  }

  private persist(key: string, data: unknown) {
    setStoredItem(key, data);
  }

  // ==================== STORIES ====================
  async getStories(options?: {
    genreSlug?: string;
    status?: string;
    sortBy?: 'updated' | 'views' | 'rating' | 'new';
    search?: string;
    page?: number;
    limit?: number;
    isExclusive?: boolean;
    includeHidden?: boolean;
  }): Promise<{ stories: Story[]; total: number; totalPages: number }> {
    this.initFromStorage();
    let result = [...this.stories];

    if (!options?.includeHidden) {
      result = result.filter(s => !s.is_hidden);
    }

    if (options?.genreSlug) {
      result = result.filter(s => s.genres.some(g => g.slug === options.genreSlug));
    }

    if (options?.status && options.status !== 'all') {
      result = result.filter(s => s.status === options.status);
    }

    if (options?.isExclusive !== undefined) {
      result = result.filter(s => s.is_exclusive === options.isExclusive);
    }

    if (options?.search) {
      const q = options.search.toLowerCase().trim();
      result = result.filter(s => 
        s.title.toLowerCase().includes(q) || 
        s.author.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    }

    // Sort
    const sortBy = options?.sortBy || 'updated';
    if (sortBy === 'updated') {
      result.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
    } else if (sortBy === 'views') {
      result.sort((a, b) => b.views - a.views);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating_avg - a.rating_avg);
    } else if (sortBy === 'new') {
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    const page = options?.page || 1;
    const limit = options?.limit || 12;
    const total = result.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginated = result.slice(startIndex, startIndex + limit);

    // Attach latest 3 chapters to each story
    const storiesWithChapters = paginated.map(story => {
      const storyChapters = this.chapters
        .filter(c => c.story_id === story.id)
        .sort((a, b) => b.chapter_number - a.chapter_number)
        .slice(0, 3)
        .map(c => ({
          id: c.id,
          chapter_number: c.chapter_number,
          title: c.title,
          created_at: c.created_at,
        }));

      return {
        ...story,
        latest_chapters: storyChapters,
      };
    });

    return {
      stories: storiesWithChapters,
      total,
      totalPages,
    };
  }

  async getStoryBySlug(slug: string): Promise<Story | null> {
    this.initFromStorage();
    const story = this.stories.find(s => s.slug === slug);
    if (!story) return null;

    const storyChapters = this.chapters
      .filter(c => c.story_id === story.id)
      .sort((a, b) => b.chapter_number - a.chapter_number)
      .slice(0, 3)
      .map(c => ({
        id: c.id,
        chapter_number: c.chapter_number,
        title: c.title,
        created_at: c.created_at,
      }));

    return {
      ...story,
      latest_chapters: storyChapters,
    };
  }

  async getStoryById(id: string): Promise<Story | null> {
    this.initFromStorage();
    const story = this.stories.find(s => s.id === id);
    return story || null;
  }

  async createStory(data: {
    title: string;
    author: string;
    description: string;
    cover_image?: string;
    genreIds: string[];
    is_exclusive: boolean;
    status: 'ongoing' | 'completed';
  }): Promise<Story> {
    this.initFromStorage();
    const selectedGenres = this.genres.filter(g => data.genreIds.includes(g.id));
    const now = new Date().toISOString();
    const slug = slugify(data.title) + '-' + Math.floor(Math.random() * 1000);

    const newStory: Story = {
      id: 'story-' + Date.now(),
      title: data.title,
      slug,
      cover_image: data.cover_image || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
      author: data.author || 'Tác giả Ẩn Danh',
      description: data.description,
      status: data.status,
      is_exclusive: data.is_exclusive,
      views: 0,
      rating_avg: 5.0,
      rating_count: 0,
      is_hidden: false,
      genres: selectedGenres.length > 0 ? selectedGenres : [this.genres[0]],
      created_at: now,
      updated_at: now,
      latest_chapters: [],
    };

    this.stories.unshift(newStory);
    this.persist(STORAGE_KEYS.STORIES, this.stories);
    return newStory;
  }

  async updateStory(id: string, updates: Partial<Story> & { genreIds?: string[] }): Promise<Story | null> {
    this.initFromStorage();
    const index = this.stories.findIndex(s => s.id === id);
    if (index === -1) return null;

    let updatedGenres = this.stories[index].genres;
    if (updates.genreIds) {
      updatedGenres = this.genres.filter(g => updates.genreIds?.includes(g.id));
    }

    const updatedStory: Story = {
      ...this.stories[index],
      ...updates,
      genres: updatedGenres,
      updated_at: new Date().toISOString(),
    };

    this.stories[index] = updatedStory;
    this.persist(STORAGE_KEYS.STORIES, this.stories);
    return updatedStory;
  }

  async deleteStory(id: string): Promise<boolean> {
    this.initFromStorage();
    this.stories = this.stories.filter(s => s.id !== id);
    this.chapters = this.chapters.filter(c => c.story_id !== id);
    this.comments = this.comments.filter(c => c.story_id !== id);
    this.persist(STORAGE_KEYS.STORIES, this.stories);
    this.persist(STORAGE_KEYS.CHAPTERS, this.chapters);
    this.persist(STORAGE_KEYS.COMMENTS, this.comments);
    return true;
  }

  async toggleHideStory(id: string): Promise<Story | null> {
    this.initFromStorage();
    const story = this.stories.find(s => s.id === id);
    if (!story) return null;
    story.is_hidden = !story.is_hidden;
    this.persist(STORAGE_KEYS.STORIES, this.stories);
    return story;
  }

  async incrementStoryViews(id: string): Promise<void> {
    this.initFromStorage();
    const story = this.stories.find(s => s.id === id);
    if (story) {
      story.views += 1;
      this.persist(STORAGE_KEYS.STORIES, this.stories);
    }
  }

  // ==================== CHAPTERS ====================
  async getChaptersByStoryId(storyId: string): Promise<Chapter[]> {
    this.initFromStorage();
    return this.chapters
      .filter(c => c.story_id === storyId)
      .sort((a, b) => a.chapter_number - b.chapter_number);
  }

  async getChapterByNumber(storySlug: string, chapterNumber: number): Promise<{
    chapter: Chapter;
    story: Story;
    prevChapterNumber: number | null;
    nextChapterNumber: number | null;
    totalChapters: number;
    allChaptersList: { id: string; chapter_number: number; title: string }[];
  } | null> {
    this.initFromStorage();
    const story = this.stories.find(s => s.slug === storySlug);
    if (!story) return null;

    const storyChapters = this.chapters
      .filter(c => c.story_id === story.id)
      .sort((a, b) => a.chapter_number - b.chapter_number);

    const chapter = storyChapters.find(c => c.chapter_number === chapterNumber);
    if (!chapter) return null;

    const currentIndex = storyChapters.findIndex(c => c.chapter_number === chapterNumber);
    const prevChapterNumber = currentIndex > 0 ? storyChapters[currentIndex - 1].chapter_number : null;
    const nextChapterNumber = currentIndex < storyChapters.length - 1 ? storyChapters[currentIndex + 1].chapter_number : null;

    // Increment chapter views
    chapter.views += 1;
    story.views += 1;
    this.persist(STORAGE_KEYS.CHAPTERS, this.chapters);
    this.persist(STORAGE_KEYS.STORIES, this.stories);

    return {
      chapter,
      story,
      prevChapterNumber,
      nextChapterNumber,
      totalChapters: storyChapters.length,
      allChaptersList: storyChapters.map(c => ({
        id: c.id,
        chapter_number: c.chapter_number,
        title: c.title,
      })),
    };
  }

  async createChapter(data: {
    story_id: string;
    chapter_number: number;
    title: string;
    content: string;
  }): Promise<Chapter> {
    this.initFromStorage();
    const now = new Date().toISOString();
    const newChapter: Chapter = {
      id: 'ch-' + Date.now(),
      story_id: data.story_id,
      chapter_number: data.chapter_number,
      title: data.title,
      content: data.content,
      views: 0,
      created_at: now,
      updated_at: now,
    };

    // Remove if duplicate chapter_number
    this.chapters = this.chapters.filter(
      c => !(c.story_id === data.story_id && c.chapter_number === data.chapter_number)
    );
    this.chapters.push(newChapter);

    // Update story's updated_at
    const story = this.stories.find(s => s.id === data.story_id);
    if (story) {
      story.updated_at = now;
      this.persist(STORAGE_KEYS.STORIES, this.stories);
    }

    this.persist(STORAGE_KEYS.CHAPTERS, this.chapters);
    return newChapter;
  }

  async updateChapter(id: string, updates: Partial<Chapter>): Promise<Chapter | null> {
    this.initFromStorage();
    const index = this.chapters.findIndex(c => c.id === id);
    if (index === -1) return null;

    this.chapters[index] = {
      ...this.chapters[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };

    this.persist(STORAGE_KEYS.CHAPTERS, this.chapters);
    return this.chapters[index];
  }

  async deleteChapter(id: string): Promise<boolean> {
    this.initFromStorage();
    this.chapters = this.chapters.filter(c => c.id !== id);
    this.persist(STORAGE_KEYS.CHAPTERS, this.chapters);
    return true;
  }

  async batchCreateChapters(storyId: string, chapters: { title: string; content: string; chapter_number?: number }[]): Promise<number> {
    this.initFromStorage();
    const existing = this.chapters.filter(c => c.story_id === storyId);
    let nextNum = existing.length > 0 ? Math.max(...existing.map(c => c.chapter_number)) + 1 : 1;
    const now = new Date().toISOString();

    chapters.forEach(ch => {
      const num = ch.chapter_number || nextNum++;
      this.chapters.push({
        id: 'ch-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        story_id: storyId,
        chapter_number: num,
        title: ch.title || `Chương ${num}`,
        content: ch.content,
        views: 0,
        created_at: now,
        updated_at: now,
      });
    });

    const story = this.stories.find(s => s.id === storyId);
    if (story) {
      story.updated_at = now;
      this.persist(STORAGE_KEYS.STORIES, this.stories);
    }

    this.persist(STORAGE_KEYS.CHAPTERS, this.chapters);
    return chapters.length;
  }

  // ==================== GENRES ====================
  async getGenres(): Promise<Genre[]> {
    this.initFromStorage();
    return this.genres;
  }

  async createGenre(name: string, description?: string): Promise<Genre> {
    this.initFromStorage();
    const newGenre: Genre = {
      id: 'g-' + Date.now(),
      name,
      slug: slugify(name),
      description: description || '',
    };
    this.genres.push(newGenre);
    this.persist(STORAGE_KEYS.GENRES, this.genres);
    return newGenre;
  }

  async deleteGenre(id: string): Promise<boolean> {
    this.initFromStorage();
    this.genres = this.genres.filter(g => g.id !== id);
    this.persist(STORAGE_KEYS.GENRES, this.genres);
    return true;
  }

  // ==================== COMMENTS ====================
  async getComments(storyId?: string, chapterId?: string): Promise<Comment[]> {
    this.initFromStorage();
    let result = [...this.comments];
    if (storyId) {
      result = result.filter(c => c.story_id === storyId);
    }
    if (chapterId) {
      result = result.filter(c => c.chapter_id === chapterId);
    }
    return result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async getAllComments(): Promise<Comment[]> {
    this.initFromStorage();
    return [...this.comments].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async addComment(params: {
    userId: string;
    storyId: string;
    chapterId?: string | null;
    content: string;
    userProfile?: { full_name: string; avatar_url?: string; role: UserRole };
  }): Promise<Comment> {
    this.initFromStorage();
    const user = this.users.find(u => u.id === params.userId);
    const story = this.stories.find(s => s.id === params.storyId);
    let chapterNum: number | undefined;
    if (params.chapterId) {
      const ch = this.chapters.find(c => c.id === params.chapterId);
      if (ch) chapterNum = ch.chapter_number;
    }

    const newComment: Comment = {
      id: 'comm-' + Date.now(),
      user_id: params.userId,
      story_id: params.storyId,
      chapter_id: params.chapterId || null,
      content: params.content,
      created_at: new Date().toISOString(),
      user: {
        id: params.userId,
        full_name: params.userProfile?.full_name || user?.full_name || 'Độc giả',
        avatar_url: params.userProfile?.avatar_url || user?.avatar_url,
        role: params.userProfile?.role || user?.role || 'user',
      },
      story_title: story?.title,
      story_slug: story?.slug,
      chapter_number: chapterNum,
    };

    this.comments.unshift(newComment);
    this.persist(STORAGE_KEYS.COMMENTS, this.comments);
    return newComment;
  }

  async deleteComment(commentId: string, userId: string, isAdmin: boolean): Promise<boolean> {
    this.initFromStorage();
    const comment = this.comments.find(c => c.id === commentId);
    if (!comment) return false;

    if (!isAdmin && comment.user_id !== userId) {
      throw new Error('Bạn không có quyền xóa bình luận này');
    }

    this.comments = this.comments.filter(c => c.id !== commentId);
    this.persist(STORAGE_KEYS.COMMENTS, this.comments);
    return true;
  }

  // ==================== RATINGS ====================
  async getRatings(storyId: string): Promise<Rating[]> {
    this.initFromStorage();
    return this.ratings.filter(r => r.story_id === storyId);
  }

  async getUserRating(userId: string, storyId: string): Promise<Rating | null> {
    this.initFromStorage();
    return this.ratings.find(r => r.user_id === userId && r.story_id === storyId) || null;
  }

  async addOrUpdateRating(params: {
    userId: string;
    storyId: string;
    score: number;
    review?: string;
    userName?: string;
  }): Promise<{ rating: Rating; story: Story }> {
    this.initFromStorage();
    const existingIndex = this.ratings.findIndex(
      r => r.user_id === params.userId && r.story_id === params.storyId
    );

    const now = new Date().toISOString();
    let rating: Rating;

    if (existingIndex >= 0) {
      this.ratings[existingIndex] = {
        ...this.ratings[existingIndex],
        score: params.score,
        review: params.review || this.ratings[existingIndex].review,
      };
      rating = this.ratings[existingIndex];
    } else {
      rating = {
        id: 'rat-' + Date.now(),
        user_id: params.userId,
        story_id: params.storyId,
        score: params.score,
        review: params.review,
        created_at: now,
        user: {
          full_name: params.userName || 'Độc giả',
        },
      };
      this.ratings.push(rating);
    }
    this.persist(STORAGE_KEYS.RATINGS, this.ratings);

    // Recalculate story rating
    const storyRatings = this.ratings.filter(r => r.story_id === params.storyId);
    const avgScore = storyRatings.reduce((acc, curr) => acc + curr.score, 0) / storyRatings.length;
    const story = this.stories.find(s => s.id === params.storyId);
    if (story) {
      story.rating_avg = Number(avgScore.toFixed(1));
      story.rating_count = storyRatings.length;
      this.persist(STORAGE_KEYS.STORIES, this.stories);
    }

    return { rating, story: story! };
  }

  // ==================== FOLLOWS ====================
  async getFollows(userId: string): Promise<Story[]> {
    this.initFromStorage();
    const userFollows = this.follows.filter(f => f.user_id === userId);
    const storyIds = userFollows.map(f => f.story_id);
    return this.stories.filter(s => storyIds.includes(s.id));
  }

  async isFollowing(userId: string, storyId: string): Promise<boolean> {
    this.initFromStorage();
    return this.follows.some(f => f.user_id === userId && f.story_id === storyId);
  }

  async toggleFollow(userId: string, storyId: string): Promise<{ isFollowing: boolean }> {
    this.initFromStorage();
    const index = this.follows.findIndex(f => f.user_id === userId && f.story_id === storyId);
    let isFollowing = false;

    if (index >= 0) {
      this.follows.splice(index, 1);
      isFollowing = false;
    } else {
      this.follows.push({
        id: 'fol-' + Date.now(),
        user_id: userId,
        story_id: storyId,
        created_at: new Date().toISOString(),
      });
      isFollowing = true;
    }

    this.persist(STORAGE_KEYS.FOLLOWS, this.follows);
    return { isFollowing };
  }

  // ==================== READING HISTORY ====================
  async getReadingHistory(userId: string): Promise<ReadingHistoryItem[]> {
    this.initFromStorage();
    const userHistory = this.history
      .filter(h => h.user_id === userId)
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());

    return userHistory.map(h => {
      const story = this.stories.find(s => s.id === h.story_id);
      const chapter = this.chapters.find(c => c.id === h.chapter_id);
      return {
        ...h,
        story,
        chapter_title: chapter?.title || `Chương ${h.chapter_number}`,
      };
    });
  }

  async saveReadingHistory(userId: string, storyId: string, chapterId: string, chapterNumber: number): Promise<void> {
    this.initFromStorage();
    const index = this.history.findIndex(h => h.user_id === userId && h.story_id === storyId);
    const now = new Date().toISOString();

    if (index >= 0) {
      this.history[index] = {
        ...this.history[index],
        chapter_id: chapterId,
        chapter_number: chapterNumber,
        updated_at: now,
      };
    } else {
      this.history.unshift({
        id: 'hist-' + Date.now(),
        user_id: userId,
        story_id: storyId,
        chapter_id: chapterId,
        chapter_number: chapterNumber,
        updated_at: now,
      });
    }

    this.persist(STORAGE_KEYS.HISTORY, this.history);
  }

  async clearReadingHistory(userId: string): Promise<void> {
    this.initFromStorage();
    this.history = this.history.filter(h => h.user_id !== userId);
    this.persist(STORAGE_KEYS.HISTORY, this.history);
  }

  async removeReadingHistoryItem(userId: string, historyId: string): Promise<void> {
    this.initFromStorage();
    this.history = this.history.filter(h => !(h.id === historyId && h.user_id === userId));
    this.persist(STORAGE_KEYS.HISTORY, this.history);
  }

  // ==================== RANKINGS ====================
  async getRankings(timeframe: 'day' | 'week' | 'month' | 'all'): Promise<Story[]> {
    this.initFromStorage();
    const sorted = [...this.stories].filter(s => !s.is_hidden);

    // Multipliers for realistic relative variations
    if (timeframe === 'day') {
      sorted.sort((a, b) => (b.views % 137) - (a.views % 137));
    } else if (timeframe === 'week') {
      sorted.sort((a, b) => (b.views % 997) - (a.views % 997));
    } else {
      sorted.sort((a, b) => b.views - a.views);
    }

    return sorted.slice(0, 10);
  }

  // ==================== USERS & ADMIN ====================
  async getUsers(): Promise<Profile[]> {
    this.initFromStorage();
    return this.users;
  }

  async updateUserRole(userId: string, role: UserRole): Promise<Profile | null> {
    this.initFromStorage();
    const user = this.users.find(u => u.id === userId);
    if (!user) return null;
    user.role = role;
    this.persist(STORAGE_KEYS.USERS, this.users);
    return user;
  }

  async toggleBanUser(userId: string): Promise<Profile | null> {
    this.initFromStorage();
    const user = this.users.find(u => u.id === userId);
    if (!user) return null;
    user.is_banned = !user.is_banned;
    this.persist(STORAGE_KEYS.USERS, this.users);
    return user;
  }

  async getAdminStats(): Promise<{
    totalStories: number;
    totalUsers: number;
    totalChapters: number;
    todayViews: number;
  }> {
    this.initFromStorage();
    const totalStories = this.stories.length;
    const totalUsers = this.users.length;
    const totalChapters = this.chapters.length;
    const totalViews = this.stories.reduce((acc, s) => acc + s.views, 0);
    // Estimated today views
    const todayViews = Math.round(totalViews * 0.08);

    return {
      totalStories,
      totalUsers,
      totalChapters,
      todayViews,
    };
  }
}

export const dataService = new DataService();
