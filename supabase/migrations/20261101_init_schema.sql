-- ==========================================================
-- E-BookByHeu Database Migration
-- PostgreSQL / Supabase Schema with Row Level Security (RLS)
-- ==========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (Extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    is_banned BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. GENRES
CREATE TABLE IF NOT EXISTS public.genres (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. STORIES
CREATE TABLE IF NOT EXISTS public.stories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    cover_image TEXT NOT NULL,
    author TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'ongoing' CHECK (status IN ('ongoing', 'completed')),
    is_exclusive BOOLEAN NOT NULL DEFAULT FALSE,
    views BIGINT NOT NULL DEFAULT 0,
    rating_avg NUMERIC(3, 2) NOT NULL DEFAULT 5.0,
    rating_count INT NOT NULL DEFAULT 0,
    is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. STORY_GENRES (Many-to-Many relation)
CREATE TABLE IF NOT EXISTS public.story_genres (
    story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
    genre_id UUID NOT NULL REFERENCES public.genres(id) ON DELETE CASCADE,
    PRIMARY KEY (story_id, genre_id)
);

-- 5. CHAPTERS
CREATE TABLE IF NOT EXISTS public.chapters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
    chapter_number INT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    views BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT unique_story_chapter UNIQUE (story_id, chapter_number)
);

-- 6. FOLLOWS (User follows stories)
CREATE TABLE IF NOT EXISTS public.follows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT unique_user_follow UNIQUE (user_id, story_id)
);

-- 7. READING_HISTORY
CREATE TABLE IF NOT EXISTS public.reading_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
    chapter_id UUID NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
    chapter_number INT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT unique_user_story_history UNIQUE (user_id, story_id)
);

-- 8. COMMENTS
CREATE TABLE IF NOT EXISTS public.comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
    chapter_id UUID REFERENCES public.chapters(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 9. RATINGS (1-5 stars, 1 per user per story)
CREATE TABLE IF NOT EXISTS public.ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
    score INT NOT NULL CHECK (score >= 1 AND score <= 5),
    review TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT unique_user_story_rating UNIQUE (user_id, story_id)
);

-- 10. STORY_VIEWS (For Day / Week / Month trending rankings)
CREATE TABLE IF NOT EXISTS public.story_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
    viewed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==========================================================
-- INDEXES FOR MAXIMUM QUERY PERFORMANCE
-- ==========================================================
CREATE INDEX IF NOT EXISTS idx_stories_slug ON public.stories(slug);
CREATE INDEX IF NOT EXISTS idx_stories_views ON public.stories(views DESC);
CREATE INDEX IF NOT EXISTS idx_stories_rating ON public.stories(rating_avg DESC);
CREATE INDEX IF NOT EXISTS idx_stories_updated_at ON public.stories(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_chapters_story_id ON public.chapters(story_id, chapter_number ASC);
CREATE INDEX IF NOT EXISTS idx_comments_story ON public.comments(story_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_user ON public.comments(user_id);
CREATE INDEX IF NOT EXISTS idx_follows_user ON public.follows(user_id);
CREATE INDEX IF NOT EXISTS idx_reading_history_user ON public.reading_history(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_story_views_date ON public.story_views(story_id, viewed_at DESC);

-- ==========================================================
-- TRIGGERS & FUNCTIONS
-- ==========================================================

-- Trigger to recalculate average rating when a rating is inserted or updated
CREATE OR REPLACE FUNCTION public.handle_update_story_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.stories
    SET 
        rating_count = (SELECT COUNT(*) FROM public.ratings WHERE story_id = NEW.story_id),
        rating_avg = COALESCE((SELECT ROUND(AVG(score), 2) FROM public.ratings WHERE story_id = NEW.story_id), 5.0)
    WHERE id = NEW.story_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_rating_change ON public.ratings;
CREATE TRIGGER on_rating_change
AFTER INSERT OR UPDATE OR DELETE ON public.ratings
FOR EACH ROW EXECUTE FUNCTION public.handle_update_story_rating();

-- Automatically create profile on Supabase auth.users signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'),
        COALESCE(NEW.raw_user_meta_data->>'role', 'user')
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==========================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_genres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_views ENABLE ROW LEVEL SECURITY;

-- Helper to check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role = 'admin' AND is_banned = FALSE
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. PROFILES POLICIES
CREATE POLICY "Public profiles are viewable by everyone" 
ON public.profiles FOR SELECT USING (TRUE);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can manage all profiles" 
ON public.profiles FOR ALL USING (public.is_admin());

-- 2. STORIES POLICIES
CREATE POLICY "Public can view unhidden stories" 
ON public.stories FOR SELECT USING (is_hidden = FALSE OR public.is_admin());

CREATE POLICY "Admins can insert stories" 
ON public.stories FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update stories" 
ON public.stories FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins can delete stories" 
ON public.stories FOR DELETE USING (public.is_admin());

-- 3. CHAPTERS POLICIES
CREATE POLICY "Public can view chapters of unhidden stories" 
ON public.chapters FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.stories s WHERE s.id = chapters.story_id AND (s.is_hidden = FALSE OR public.is_admin()))
);

CREATE POLICY "Admins can manage chapters" 
ON public.chapters FOR ALL USING (public.is_admin());

-- 4. GENRES POLICIES
CREATE POLICY "Public can view genres" 
ON public.genres FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage genres" 
ON public.genres FOR ALL USING (public.is_admin());

-- 5. STORY_GENRES POLICIES
CREATE POLICY "Public can view story_genres" 
ON public.story_genres FOR SELECT USING (TRUE);

CREATE POLICY "Admins can manage story_genres" 
ON public.story_genres FOR ALL USING (public.is_admin());

-- 6. FOLLOWS POLICIES
CREATE POLICY "Users can view own follows" 
ON public.follows FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own follows" 
ON public.follows FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own follows" 
ON public.follows FOR DELETE USING (auth.uid() = user_id);

-- 7. READING HISTORY POLICIES
CREATE POLICY "Users can view own reading history" 
ON public.reading_history FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can upsert own reading history" 
ON public.reading_history FOR ALL USING (auth.uid() = user_id);

-- 8. COMMENTS POLICIES
CREATE POLICY "Public can view comments" 
ON public.comments FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can insert comments" 
ON public.comments FOR INSERT WITH CHECK (auth.uid() = user_id AND NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_banned = TRUE));

CREATE POLICY "Users can update own comments" 
ON public.comments FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments or admins can delete any" 
ON public.comments FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- 9. RATINGS POLICIES
CREATE POLICY "Public can view ratings" 
ON public.ratings FOR SELECT USING (TRUE);

CREATE POLICY "Authenticated users can insert ratings" 
ON public.ratings FOR INSERT WITH CHECK (auth.uid() = user_id AND NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_banned = TRUE));

CREATE POLICY "Users can update own rating" 
ON public.ratings FOR UPDATE USING (auth.uid() = user_id);

-- 10. STORY_VIEWS POLICIES
CREATE POLICY "Public can insert story views" 
ON public.story_views FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Public can view story views" 
ON public.story_views FOR SELECT USING (TRUE);
