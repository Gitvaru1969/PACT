-- 1. Create Custom Types
CREATE TYPE pact_status AS ENUM ('pending', 'active', 'paused', 'ended');
CREATE TYPE habit_frequency AS ENUM ('daily', 'weekdays', 'weekends', 'custom');

-- 2. Create Tables

-- Profiles Table (Linked to Supabase Auth)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  push_token TEXT,
  grace_tokens INT DEFAULT 1,
  subscription_tier TEXT DEFAULT 'free',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pacts Table
CREATE TABLE pacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  creator_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  partner_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  invite_code TEXT UNIQUE,
  consequence TEXT,
  status pact_status DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  started_at TIMESTAMPTZ
);

-- Habits Table
CREATE TABLE habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pact_id UUID NOT NULL REFERENCES pacts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  frequency habit_frequency NOT NULL,
  custom_days INT[], -- 0=Sunday, 1=Monday, etc.
  reminder_time TIME,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Check-ins Table
CREATE TABLE check_ins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  check_in_date DATE NOT NULL,
  completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  note TEXT,
  UNIQUE(habit_id, user_id, check_in_date)
);

-- Streaks Table
CREATE TABLE streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pact_id UUID NOT NULL REFERENCES pacts(id) ON DELETE CASCADE,
  habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_check_in_date DATE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(pact_id, habit_id)
);

-- Nudges Table
CREATE TABLE nudges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pact_id UUID NOT NULL REFERENCES pacts(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  sent_at TIMESTAMPTZ DEFAULT NOW()
);


-- 3. Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE nudges ENABLE ROW LEVEL SECURITY;


-- 4. Create RLS Policies

-- Profiles: Users can read and update their own profile
CREATE POLICY "Users can read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Pacts: Users can read and update pacts where they are creator or partner
CREATE POLICY "Users can view their pacts" ON pacts FOR SELECT USING (auth.uid() = creator_id OR auth.uid() = partner_id);
CREATE POLICY "Users can create pacts" ON pacts FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY "Users can update their pacts" ON pacts FOR UPDATE USING (auth.uid() = creator_id OR auth.uid() = partner_id);

-- Habits: Users can manage habits for their pacts
CREATE POLICY "Users can view habits of their pacts" ON habits FOR SELECT USING (
  EXISTS (SELECT 1 FROM pacts WHERE pacts.id = habits.pact_id AND (pacts.creator_id = auth.uid() OR pacts.partner_id = auth.uid()))
);
CREATE POLICY "Users can insert habits for their pacts" ON habits FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM pacts WHERE pacts.id = habits.pact_id AND (pacts.creator_id = auth.uid() OR pacts.partner_id = auth.uid()))
);
CREATE POLICY "Users can update habits for their pacts" ON habits FOR UPDATE USING (
  EXISTS (SELECT 1 FROM pacts WHERE pacts.id = habits.pact_id AND (pacts.creator_id = auth.uid() OR pacts.partner_id = auth.uid()))
);
CREATE POLICY "Users can delete habits for their pacts" ON habits FOR DELETE USING (
  EXISTS (SELECT 1 FROM pacts WHERE pacts.id = habits.pact_id AND (pacts.creator_id = auth.uid() OR pacts.partner_id = auth.uid()))
);

-- Check-ins: Users can manage check-ins for habits in their pacts
CREATE POLICY "Users can view check-ins for their pacts" ON check_ins FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM habits
    JOIN pacts ON habits.pact_id = pacts.id
    WHERE habits.id = check_ins.habit_id AND (pacts.creator_id = auth.uid() OR pacts.partner_id = auth.uid())
  )
);
CREATE POLICY "Users can create their own check-ins" ON check_ins FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own check-ins" ON check_ins FOR UPDATE USING (auth.uid() = user_id);

-- Streaks: Readable by pact members, no insert/update/delete policies (System only)
CREATE POLICY "Users can view streaks for their pacts" ON streaks FOR SELECT USING (
  EXISTS (SELECT 1 FROM pacts WHERE pacts.id = streaks.pact_id AND (pacts.creator_id = auth.uid() OR pacts.partner_id = auth.uid()))
);

-- Nudges: Users can manage nudges in their pacts
CREATE POLICY "Users can view nudges for their pacts" ON nudges FOR SELECT USING (
  EXISTS (SELECT 1 FROM pacts WHERE pacts.id = nudges.pact_id AND (pacts.creator_id = auth.uid() OR pacts.partner_id = auth.uid()))
);
CREATE POLICY "Users can send nudges" ON nudges FOR INSERT WITH CHECK (auth.uid() = sender_id);


-- 5. Auto-create Profile Trigger (Runs on Auth Sign Up)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Map trigger to auth.users table
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- 6. Updated_at Triggers for Profiles and Streaks
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS trigger AS $$
BEGIN
  new.updated_at = NOW();
  RETURN new;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE PROCEDURE handle_updated_at();
CREATE TRIGGER streaks_updated_at BEFORE UPDATE ON streaks FOR EACH ROW EXECUTE PROCEDURE handle_updated_at();


-- 7. Enable Supabase Realtime
-- This requires assigning the tables to the `supabase_realtime` publication
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime;
COMMIT;
ALTER PUBLICATION supabase_realtime ADD TABLE pacts;
ALTER PUBLICATION supabase_realtime ADD TABLE check_ins;
ALTER PUBLICATION supabase_realtime ADD TABLE nudges;


-- 8. Storage: create bucket 'avatars' in Dashboard (Storage → New bucket → name 'avatars', public).
-- Policies: users can upload/update their own avatar at {user_id}/avatar.jpg.
CREATE POLICY "Users can upload own avatar" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users can update own avatar" ON storage.objects FOR UPDATE USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Avatar images are public" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
