-- Gharpayy Lead Management CRM MVP Database Schema (Supabase)

-- 1. DROP Tables to reset them thoroughly since schema completely changed
DROP TABLE IF EXISTS public.visits;
DROP TABLE IF EXISTS public.leads;
DROP TABLE IF EXISTS public.agents;


-- 2. Create Agents Table
CREATE TABLE IF NOT EXISTS public.agents (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'agent' CHECK (role IN ('admin', 'agent')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Leads Table
CREATE TABLE IF NOT EXISTS public.leads (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20) NOT NULL,
    source VARCHAR(50) NOT NULL DEFAULT 'Web Form',
    status VARCHAR(50) NOT NULL DEFAULT 'New Lead',
    looking_for VARCHAR(50),  -- 'boys pg', 'girls pg', 'coed/coliving'
    no_of_members INTEGER DEFAULT 1,
    amenities TEXT,
    office_address TEXT,
    accommodation VARCHAR(100),
    shift_date DATE,
    assigned_agent_id INTEGER REFERENCES public.agents(id),
    last_interacted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create Visits Table
CREATE TABLE IF NOT EXISTS public.visits (
    id SERIAL PRIMARY KEY,
    lead_id INTEGER REFERENCES public.leads(id) ON DELETE CASCADE,
    agent_id INTEGER REFERENCES public.agents(id),
    property_name VARCHAR(200) NOT NULL,
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    outcome VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Note: In Supabase, indexes are often not strictly necessary for tiny MVPs, 
-- but these will improve performance query times
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_agent ON public.leads(assigned_agent_id);
CREATE INDEX IF NOT EXISTS idx_visits_lead ON public.visits(lead_id);
CREATE INDEX IF NOT EXISTS idx_visits_agent ON public.visits(agent_id);

-- Insert Dummy Data for Assignment Roles
INSERT INTO public.agents (name, email, role)
VALUES 
  ('Rahul Sharma', 'rahul@gharpayy.com', 'admin'),
  ('Priya Patel', 'priya@gharpayy.com', 'agent'),
  ('Amit Kumar', 'amit@gharpayy.com', 'agent')
ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role;

-- 5. Row Level Security (RLS) Policies
-- The backend uses the Supabase anon key, so we need to permit access.
-- Warning: In a production app, you should restrict this logic or use a Service Role Key.
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anon access" ON public.agents;
CREATE POLICY "Allow anon access" ON public.agents FOR ALL USING (true);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anon access" ON public.leads;
CREATE POLICY "Allow anon access" ON public.leads FOR ALL USING (true);

ALTER TABLE public.visits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anon access" ON public.visits;
CREATE POLICY "Allow anon access" ON public.visits FOR ALL USING (true);
