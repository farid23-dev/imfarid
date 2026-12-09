-- Supabase SQL Schema for imfarid.com
-- Run this in your Supabase SQL Editor

-- Experiences table
CREATE TABLE IF NOT EXISTS experiences (
  id SERIAL PRIMARY KEY,
  company TEXT NOT NULL,
  position TEXT NOT NULL,
  location TEXT,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  description TEXT[] DEFAULT '{}',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Blog posts table
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image TEXT,
  published BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Projects/Portfolio table
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  content TEXT,
  cover_image TEXT,
  images TEXT[] DEFAULT '{}',
  technologies TEXT[] DEFAULT '{}',
  live_url TEXT,
  github_url TEXT,
  category TEXT DEFAULT 'website',
  featured BOOLEAN DEFAULT false,
  expired BOOLEAN DEFAULT false,
  for_sale BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Skills table (optional - can also be hardcoded)
CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

-- Contact messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Public read access policies
CREATE POLICY "Public read experiences" ON experiences FOR SELECT USING (true);
CREATE POLICY "Public read published posts" ON posts FOR SELECT USING (published = true);
CREATE POLICY "Public read projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Public read skills" ON skills FOR SELECT USING (true);

-- Allow public to insert contact messages (anyone can submit the form)
CREATE POLICY "Public insert contact messages" ON contact_messages FOR INSERT WITH CHECK (true);

-- Optional: keep projects empty and manage them from /admin
-- (Do not seed dummy projects — they confuse real CMS data.)

-- Insert default experiences
INSERT INTO experiences (company, position, location, start_date, end_date, description, sort_order) VALUES
('Meridian Media', 'Lead IT Specialist', 'Remote', 'August 2026', 'Present', ARRAY['Developed and deployed PHP-based, React-based, and Next.js-based websites integrated with internal affiliate and tracking systems', 'Managed server-side hosting environments, including configuration, deployment, and maintenance', 'Coordinated product management, inventory workflows, and order processing systems', 'Providing technical support to the customers'], 1),
('Kodely', 'Co-Founder & CTO', 'Remote', 'August 2026', 'Present', ARRAY['Developed and deployed PHP-based, React-based, and Next.js-based websites integrated with internal affiliate and tracking systems', 'Managed server-side hosting environments, including configuration, deployment, and maintenance', 'Coordinated product management, inventory workflows, and order processing systems'], 2),
('Lumex Ltd.', 'Lead IT Specialist', 'Hybrid', 'June 2026', 'Present', ARRAY['Developed and deployed PHP-based, React-based, and Next.js-based websites integrated with internal affiliate and tracking systems', 'Managed server-side hosting environments, including configuration, deployment, and maintenance', 'Implemented tracking solutions (pixels, analytics, data flow) to ensure accurate performance', 'Monitored production environments and resolved hosting, domain, and deployment-related issues'], 3),
('Solidleads Ltd.', 'IT Specialist', 'On-Site', 'May 2026', 'Present', ARRAY['Developed and deployed PHP-based, React-based, and Next.js-based websites integrated with internal affiliate and tracking systems', 'Managed server-side hosting environments, including configuration, deployment, and maintenance', 'Implemented tracking solutions (pixels, analytics, data flow) to ensure accurate performance monitoring'], 4),
('ROI House', 'IT Specialist', 'Remote', 'March 2026', 'June 2026', ARRAY['Developed and deployed PHP-based, React-based, and Next.js-based websites integrated with internal affiliate and tracking systems', 'Managed server-side hosting environments, including configuration, deployment, and maintenance', 'Monitored production environments and resolved hosting, domain, and deployment-related issues'], 5),
('Traffbraza LLC', 'IT Specialist', 'Remote', 'December 2025', 'July 2026', ARRAY['Developed and deployed PHP-based, React-based, and Next.js-based websites integrated with internal affiliate and tracking systems', 'Managed server-side hosting environments, including configuration, deployment, and maintenance', 'Implemented tracking solutions to ensure accurate performance monitoring'], 6),
('ROI House', 'Affiliate Mediabuyer', 'Remote', 'July 2025', 'January 2026', ARRAY['Launched and optimized performance-driven campaigns through Google Ads for affiliate offers', 'Monitored campaign performance, budgets, and conversion tracking to maximize ROI and lead quality'], 7),
('Traffle Agency', 'IT Specialist & IT Operations Manager', 'Remote', 'January 2025', 'November 2025', ARRAY['Developed and deployed PHP-based, React-based, and Next.js-based websites integrated with internal affiliate and tracking systems', 'Managed hosting environments, server configurations, and technical infrastructure', 'Oversaw IT operations to ensure smooth workflow, system stability, and timely project delivery', 'Coordinated technical processes between development and marketing teams'], 8),
('Selcany.com, Kennzy.com & Hexamats.com', 'Ecommerce Manager', 'Hybrid', 'January 2022', 'February 2023', ARRAY['Managed technical operations of three e-commerce platforms, ensuring website stability and performance', 'Oversaw hosting environments, frontend updates, and platform maintenance', 'Coordinated product management, inventory workflows, and order processing systems'], 9),
('Solidleads Ltd.', 'IT Specialist & Affiliate Mediabuyer', 'On-site', 'February 2021', 'April 2025', ARRAY['Developed and deployed PHP-based websites integrated with internal affiliate and tracking systems', 'Managed high-budget advertising campaigns across Google Ads, Microsoft Ads, Meta Ads, Kayzen, UAC', 'Optimized campaigns through audience targeting, bid strategies, funnel testing, and performance analysis', 'Executed App Store Optimization (ASO) strategies to improve app visibility and conversion rates'], 10),
('SM Consulting', 'Full Stack Web Developer Intern', 'On-site', 'September 2020', 'January 2021', ARRAY['Developed web applications using C# and .NET technologies', 'Built and maintained responsive front-end interfaces using HTML, CSS, and JavaScript', 'Collaborated with team members to implement new functionalities and improve code quality'], 11),
('Zipatto Smart Home Systems', 'Full Stack Web Developer Intern', 'On-site', 'December 2019', 'February 2020', ARRAY['Developed web applications using C# and .NET technologies', 'Built and maintained responsive front-end interfaces using HTML, CSS, and JavaScript'], 12),
('Millisoft', 'Information Technology Mentor', 'On-site', 'June 2019', 'November 2019', ARRAY['Mentored students in web development fundamentals and practical coding exercises', 'Provided code reviews, technical feedback, and problem-solving support'], 13);

-- Optional bilingual columns (run if tables already exist)
ALTER TABLE posts ADD COLUMN IF NOT EXISTS title_az TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS excerpt_az TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS content_az TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cover_image TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS description_az TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'website';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS expired BOOLEAN DEFAULT false;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS for_sale BOOLEAN DEFAULT false;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS github_url TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS technologies TEXT[] DEFAULT '{}';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS title_az TEXT;
ALTER TABLE experiences ADD COLUMN IF NOT EXISTS position_az TEXT;
ALTER TABLE experiences ADD COLUMN IF NOT EXISTS location_az TEXT;
ALTER TABLE experiences ADD COLUMN IF NOT EXISTS start_date_az TEXT;
ALTER TABLE experiences ADD COLUMN IF NOT EXISTS end_date_az TEXT;
ALTER TABLE experiences ADD COLUMN IF NOT EXISTS description_az TEXT[];

-- Education table
CREATE TABLE IF NOT EXISTS education (
  id SERIAL PRIMARY KEY,
  school TEXT NOT NULL,
  school_az TEXT,
  degree TEXT NOT NULL,
  degree_az TEXT,
  field TEXT,
  field_az TEXT,
  location TEXT,
  location_az TEXT,
  start_date TEXT NOT NULL,
  start_date_az TEXT,
  end_date TEXT NOT NULL,
  end_date_az TEXT,
  description TEXT[] DEFAULT '{}',
  description_az TEXT[] DEFAULT '{}',
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE education ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read education" ON education;
CREATE POLICY "Public read education" ON education FOR SELECT USING (true);

-- Certifications table
CREATE TABLE IF NOT EXISTS certifications (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  title_az TEXT,
  organization TEXT NOT NULL,
  organization_az TEXT,
  year TEXT,
  year_az TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read certifications" ON certifications;
CREATE POLICY "Public read certifications" ON certifications FOR SELECT USING (true);

-- Blog comments (durable; used instead of local JSON when Supabase is configured)
CREATE TABLE IF NOT EXISTS blog_comments (
  id BIGSERIAL PRIMARY KEY,
  post_id TEXT NOT NULL,
  post_slug TEXT DEFAULT '',
  post_title TEXT DEFAULT '',
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  reply TEXT,
  replied_at TIMESTAMP WITH TIME ZONE,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS blog_comments_post_id_idx ON blog_comments (post_id);
CREATE INDEX IF NOT EXISTS blog_comments_created_at_idx ON blog_comments (created_at DESC);

ALTER TABLE blog_comments ADD COLUMN IF NOT EXISTS approved BOOLEAN DEFAULT true;

-- Likes (posts & projects; one row per visitor)
CREATE TABLE IF NOT EXISTS likes (
  id BIGSERIAL PRIMARY KEY,
  item_type TEXT NOT NULL CHECK (item_type IN ('posts', 'projects')),
  item_id TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (item_type, item_id, visitor_id)
);

CREATE INDEX IF NOT EXISTS likes_item_idx ON likes (item_type, item_id);

ALTER TABLE blog_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- Public can read/create comments; admin ops use the service role key (bypasses RLS)
CREATE POLICY "Public read blog comments" ON blog_comments FOR SELECT USING (true);
CREATE POLICY "Public insert blog comments" ON blog_comments FOR INSERT WITH CHECK (true);

CREATE POLICY "Public read likes" ON likes FOR SELECT USING (true);
CREATE POLICY "Public insert likes" ON likes FOR INSERT WITH CHECK (true);
CREATE POLICY "Public delete own likes" ON likes FOR DELETE USING (true);

-- First-party analytics (admin reads via service role; inserts via service role API)
CREATE TABLE IF NOT EXISTS page_views (
  id BIGSERIAL PRIMARY KEY,
  path TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  device TEXT DEFAULT 'desktop',
  browser TEXT DEFAULT 'Other',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS page_views_created_at_idx ON page_views (created_at DESC);
CREATE INDEX IF NOT EXISTS page_views_path_idx ON page_views (path);
CREATE INDEX IF NOT EXISTS page_views_visitor_idx ON page_views (visitor_id);

ALTER TABLE page_views ADD COLUMN IF NOT EXISTS device TEXT DEFAULT 'desktop';
ALTER TABLE page_views ADD COLUMN IF NOT EXISTS browser TEXT DEFAULT 'Other';

ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

-- Uploads: create a public Storage bucket named "uploads" in the Supabase dashboard
-- (Storage → New bucket → name: uploads → Public bucket).
-- Optional: set SUPABASE_UPLOADS_BUCKET=uploads on the backend.
