/*
# ZAX AI OFFICE — initial schema (single-tenant, no auth)

1. Plain-English explanation
   This creates all persistent storage for the virtual AI company: employee
   profiles (the CEO + 10 AI employees), projects, tasks, chat messages
   (private and group), activity records, and settings. It also seeds the
   11 fixed characters so the app has data from first launch.

2. New tables
   - employees:      fixed roster (CEO + 10 AI employees). `slug` is a stable
                     key used by the frontend (ceo, manager, researcher, ...).
                     Holds name/title/role, avatar (optional uploaded photo URL),
                     status (idle/working/thinking/waiting_approval/completed/blocked),
                     workstation coordinates for the isometric office, and color.
   - projects:       company projects created by the CEO. Title, description,
                     status (pending/active/completed), priority, deadline,
                     progress (0-100), assignees (array of employee slugs).
   - tasks:          tasks belonging to projects, assigned to one employee.
                     status (pending/working/waiting_approval/completed/blocked),
                     priority, deadline, progress, notes, and history
                     (jsonb array of change records).
   - messages:       chat messages. `channel` is 'group' or an employee slug
                     for private chats with that employee. `sender` is 'ceo'
                     or an employee slug.
   - activities:     live activity feed records (type, employee, project,
                     task, message).
   - settings:       single-row keyed store (id = 1) for app settings:
                     language, demo mode flag, CEO profile (photo, name), etc.

3. Modified tables
   - none (initial migration)

4. Security
   - RLS enabled on every table.
   - This is a single-tenant app with no sign-in, so policies allow
     `anon` + `authenticated` to read and write. USING(true) is intentional:
     the data is the company's shared workspace, not user-owned data.
   - All tables granted SELECT/INSERT/UPDATE/DELETE to anon + authenticated.
   - service_role also granted for future edge functions (AI proxy,
     Telegram notifications).

5. Notes
   - Seeded employees use fixed slugs (never generated ids) so the frontend
     can reference them deterministically.
   - Idempotent: safe to re-run.
*/

CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  title_en text NOT NULL,
  title_uz text NOT NULL,
  title_ru text NOT NULL,
  role text NOT NULL,
  role_uz text,
  role_ru text,
  color text NOT NULL DEFAULT '#a855f7',
  avatar_url text,
  status text NOT NULL DEFAULT 'idle',
  x int NOT NULL DEFAULT 0,
  y int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  priority text NOT NULL DEFAULT 'medium',
  deadline date,
  progress int NOT NULL DEFAULT 0,
  assignees text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  assignee text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  priority text NOT NULL DEFAULT 'medium',
  deadline date,
  progress int NOT NULL DEFAULT 0,
  notes text NOT NULL DEFAULT '',
  history jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel text NOT NULL,
  sender text NOT NULL,
  body text NOT NULL,
  demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  employee text,
  project text,
  task text,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  language text NOT NULL DEFAULT 'uz',
  demo_mode boolean NOT NULL DEFAULT true,
  ceo_name text NOT NULL DEFAULT 'CEO',
  ceo_photo_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE employees  ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects   ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks      ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages   ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings   ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON employees, projects, tasks, messages, activities, settings TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "employees_public" ON employees;
CREATE POLICY "employees_public" ON employees FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "employees_update" ON employees;
CREATE POLICY "employees_update" ON employees FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "employees_insert" ON employees;
CREATE POLICY "employees_insert" ON employees FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "projects_public" ON projects;
CREATE POLICY "projects_public" ON projects FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "projects_insert" ON projects;
CREATE POLICY "projects_insert" ON projects FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "projects_update" ON projects;
CREATE POLICY "projects_update" ON projects FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "projects_delete" ON projects;
CREATE POLICY "projects_delete" ON projects FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "tasks_public" ON tasks;
CREATE POLICY "tasks_public" ON tasks FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "tasks_insert" ON tasks;
CREATE POLICY "tasks_insert" ON tasks FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "tasks_update" ON tasks;
CREATE POLICY "tasks_update" ON tasks FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "tasks_delete" ON tasks;
CREATE POLICY "tasks_delete" ON tasks FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "messages_public" ON messages;
CREATE POLICY "messages_public" ON messages FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "messages_insert" ON messages;
CREATE POLICY "messages_insert" ON messages FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "activities_public" ON activities;
CREATE POLICY "activities_public" ON activities FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "activities_insert" ON activities;
CREATE POLICY "activities_insert" ON activities FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "activities_delete" ON activities;
CREATE POLICY "activities_delete" ON activities FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "settings_public" ON settings;
CREATE POLICY "settings_public" ON settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "settings_update" ON settings;
CREATE POLICY "settings_update" ON settings FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "settings_insert" ON settings;
CREATE POLICY "settings_insert" ON settings FOR INSERT TO anon, authenticated WITH CHECK (true);

INSERT INTO employees (slug, name, title_en, title_uz, title_ru, role, role_uz, role_ru, color, status, x, y) VALUES
  ('ceo',        'CEO',              'Company Owner',      'Kompaniya egasi',            'Владелец компании',        'authority',  'Butun kompaniyani boshqaradi va qaror qabul qiladi', 'Управляет компанией и принимает решения', '#facc15', 'idle',      0,   -170),
  ('manager',    'AI Manager',       'AI Manager',         'AI Menejer',                 'AI Менеджер',              'management', 'Barcha xodimlarni boshqaradi va ishlarni taqsimlaydi', 'Управляет сотрудниками и распределяет работу', '#a855f7', 'idle',    230, -120),
  ('researcher', 'AI Researcher',    'AI Researcher',      'AI Tadqiqotchi',             'AI Исследователь',         'research',   'G‘oyalar, bozor va raqobatni tadqiq qiladi', 'Исследует идеи, рынок и конкурентов', '#38bdf8', 'idle',    420, -40),
  ('pm',         'AI Project Manager','AI Project Manager','AI Loyiha Menejeri',         'AI Проект-менеджер',       'planning',   'Loyihalarni rejalashtiradi, vazifalar va muddatlarni belgilaydi', 'Планирует проекты, задачи и сроки', '#34d399', 'idle', 460, 60),
  ('developer',  'AI Developer',     'AI Developer',       'AI Dasturchi',               'AI Разработчик',           'development','Veb-saytlar, ilovalar va dasturiy mahsulotlar yaratadi', 'Создаёт сайты, приложения и софт', '#818cf8', 'idle', 230, -20),
  ('automation', 'AI Automation',    'AI Automation',      'AI Avtomatlashtirish',       'AI Автоматизация',         'automation', 'Telegram botlar, AI agentlar va avtomatik tizimlar yaratadi', 'Создаёт Telegram-ботов и автоматизацию', '#fb923c', 'idle', 150, 80),
  ('designer',   'AI Designer',      'AI Designer',        'AI Dizayner',                'AI Дизайнер',              'design',     'Logotip, brending va UI/UX dizayn yaratadi', 'Создаёт логотипы, брендинг и UI/UX', '#f472b6', 'idle', -160, -140),
  ('creator',    'AI Creator',       'AI Creator',         'AI Kontent Yaratuvchi',      'AI Креатор',               'content',    'Video, rasm, skript va kontent yaratadi', 'Создаёт видео, изображения и контент', '#fbbf24', 'idle', -320, -60),
  ('marketer',   'AI Marketer',      'AI Marketer',        'AI Marketolog',              'AI Маркетолог',            'marketing',  'Instagram, YouTube va reklama strategiyalarini boshqaradi', 'Ведёт Instagram, YouTube и рекламу', '#4ade80', 'idle', -420, 40),
  ('sales',      'AI Sales',         'AI Sales',           'AI Sotuv',                   'AI Продажи',               'sales',      'Mijozlar, lidlar va buyurtmalar bilan ishlaydi', 'Работает с клиентами, лидами и заказами', '#22d3ee', 'idle', -300, 120),
  ('analyst',    'AI Analyst',       'AI Analyst',         'AI Analitik',                'AI Аналитик',              'analysis',   'Natijalarni tahlil qiladi va hisobotlar tayyorlaydi', 'Анализирует результаты и готовит отчёты', '#e879f9', 'idle', -120, 150)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_messages_channel ON messages(channel, created_at);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON tasks(assignee);
CREATE INDEX IF NOT EXISTS idx_tasks_project ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_activities_created ON activities(created_at DESC);
