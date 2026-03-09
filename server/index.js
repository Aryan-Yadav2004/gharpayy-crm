import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

let supabase = null;
if (supabaseUrl && supabaseKey && supabaseUrl !== 'YOUR_SUPABASE_PROJECT_URL') {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log('Supabase client initialized.');
} else {
    console.warn('Missing SUPABASE_URL or SUPABASE_KEY in .env. API calls will fail.');
}

// Agent Round Robin Tracking
let lastAssignedIdx = -1;

app.get('/api/health', (req, res) => res.send('Gharpayy CRM API is running (Supabase connected)'));

// --- Agents / Auth Mock ---
app.get('/api/agents', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: 'Supabase client not configured' });
    try {
        const { data, error } = await supabase.from('agents').select('*').order('id', { ascending: true });
        if (error) throw error;
        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch agents' });
    }
});

// --- Leads ---
// 1. Extended Lead Capture & Assignment
app.post('/api/leads', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: 'Supabase client not configured' });
    const {
        name, email, phone, source, looking_for,
        no_of_members, amenities, office_address,
        accommodation, shift_date
    } = req.body;

    try {
        // Fetch available agents for round-robin assignment
        const { data: agents, error: agentError } = await supabase
            .from('agents')
            .select('id, name')
            .eq('role', 'agent') // Only assign to actual agents
            .order('id', { ascending: true });

        if (agentError) throw agentError;

        let assigned_agent_id = null;
        if (agents && agents.length > 0) {
            lastAssignedIdx = (lastAssignedIdx + 1) % agents.length;
            assigned_agent_id = agents[lastAssignedIdx].id;
        }

        const insertData = {
            name, email, phone, source: source || 'Web Form',
            looking_for, no_of_members, amenities, office_address,
            accommodation, shift_date, assigned_agent_id
        };

        const { data: result, error } = await supabase
            .from('leads')
            .insert([insertData])
            .select()
            .single();

        if (error) throw error;
        res.status(201).json({ message: 'Lead captured successfully', lead: result });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to capture lead' });
    }
});

// 2. Lead Pipeline GET (RBAC)
app.get('/api/leads', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: 'Supabase client not configured' });

    const { role, agentId } = req.query; // Auth mock

    try {
        let query = supabase
            .from('leads')
            .select(`
                *,
                agent:agents!leads_assigned_agent_id_fkey(name)
            `)
            .order('created_at', { ascending: false });

        // RBAC filtering
        if (role === 'agent' && agentId) {
            query = query.eq('assigned_agent_id', agentId);
        }

        const { data, error } = await query;
        if (error) throw error;

        // Map the relation to match original flat 'agent_name' format
        const formattedData = data.map(l => ({
            ...l,
            agent_name: l.agent ? l.agent.name : null
        }));
        res.json(formattedData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch leads' });
    }
});

// Lead Details GET
app.get('/api/leads/:id', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: 'Supabase client not configured' });
    const { id } = req.params;
    try {
        const { data, error } = await supabase
            .from('leads')
            .select(`
                *,
                agent:agents!leads_assigned_agent_id_fkey(name)
            `)
            .eq('id', id)
            .single();

        if (error) throw error;

        const formattedData = {
            ...data,
            agent_name: data.agent ? data.agent.name : null
        };
        res.json(formattedData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch lead details' });
    }
});

// 3. Lead Pipeline Update Stage (Updates Last Interacted)
app.put('/api/leads/:id/stage', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: 'Supabase client not configured' });
    const { id } = req.params;
    const { status } = req.body;
    try {
        const now = new Date().toISOString();
        const { data, error } = await supabase
            .from('leads')
            .update({ status, updated_at: now, last_interacted_at: now })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        res.json({ message: 'Lead stage updated', lead: data });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update lead stage' });
    }
});

// Update Last Interacted ONLY (for WhatsApp button clicks)
app.post('/api/leads/:id/interact', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: 'Supabase client not configured' });
    const { id } = req.params;
    try {
        const now = new Date().toISOString();
        const { data, error } = await supabase
            .from('leads')
            .update({ last_interacted_at: now })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        res.json({ message: 'Interaction logged', lead: data });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to log interaction' });
    }
});

// --- Visits ---
// 4. Visit Scheduling
app.post('/api/visits', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: 'Supabase client not configured' });
    const { lead_id, agent_id, property_name, scheduled_at } = req.body;
    try {
        const { data: visitData, error: visitError } = await supabase
            .from('visits')
            .insert([{ lead_id, agent_id, property_name, scheduled_at }])
            .select()
            .single();

        if (visitError) throw visitError;

        // Update lead status to Visit Scheduled
        const now = new Date().toISOString();
        const { error: leadError } = await supabase
            .from('leads')
            .update({ status: 'Visit Scheduled', updated_at: now, last_interacted_at: now })
            .eq('id', lead_id);

        if (leadError) throw leadError;

        res.status(201).json({ message: 'Visit scheduled', visit: visitData });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to schedule visit' });
    }
});

// Get Visits (RBAC)
app.get('/api/visits', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: 'Supabase client not configured' });

    const { role, agentId } = req.query;

    try {
        let query = supabase
            .from('visits')
            .select(`
                *,
                lead:leads!visits_lead_id_fkey(name, phone)
            `)
            .order('scheduled_at', { ascending: true });

        // RBAC filtering
        if (role === 'agent' && agentId) {
            query = query.eq('agent_id', agentId);
        }

        const { data, error } = await query;
        if (error) throw error;

        // Format to match old output
        const formattedData = data.map(v => ({
            ...v,
            lead_name: v.lead ? v.lead.name : null,
            lead_phone: v.lead ? v.lead.phone : null
        }));

        res.json(formattedData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch visits' });
    }
});

// Update Visit Outcome
app.put('/api/visits/:id', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: 'Supabase client not configured' });
    const { id } = req.params;
    const { outcome } = req.body; // 'Pending', 'Completed', 'Cancelled'
    try {
        const now = new Date().toISOString();
        const { data: visitData, error: visitError } = await supabase
            .from('visits')
            .update({ outcome, updated_at: now })
            .eq('id', id)
            .select()
            .single();

        if (visitError) throw visitError;

        // Update lead status conditionally
        if (outcome === 'Completed' && visitData) {
            await supabase
                .from('leads')
                .update({ status: 'Visit Completed', updated_at: now, last_interacted_at: now })
                .eq('id', visitData.lead_id);
        } else if (outcome === 'Cancelled' && visitData) {
            await supabase
                .from('leads')
                .update({ status: 'Property Suggested', updated_at: now, last_interacted_at: now })
                .eq('id', visitData.lead_id);
        }

        res.json({ message: 'Visit outcome updated', visit: visitData });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update visit' });
    }
});

// --- Reminders & Dashboard ---
// 5. Follow-up Reminders (RBAC)
app.get('/api/reminders', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: 'Supabase client not configured' });

    const { role, agentId } = req.query;

    try {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        let query = supabase
            .from('leads')
            .select(`
                *,
                agent:agents!leads_assigned_agent_id_fkey(name)
            `)
            .lt('updated_at', oneDayAgo)
            .not('status', 'in', '("Booked","Lost")')
            .order('updated_at', { ascending: true });

        // RBAC filtering
        if (role === 'agent' && agentId) {
            query = query.eq('assigned_agent_id', agentId);
        }

        const { data, error } = await query;
        if (error) throw error;

        const formattedData = data.map(l => ({
            ...l,
            agent_name: l.agent ? l.agent.name : null
        }));
        res.json(formattedData);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch reminders' });
    }
});

// 6. Dashboard Stats (RBAC)
app.get('/api/dashboard', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: 'Supabase client not configured' });

    const { role, agentId } = req.query;

    try {
        let leadsQuery = supabase.from('leads').select('*', { count: 'exact', head: true });
        let bookedLeadsQuery = supabase.from('leads').select('*', { count: 'exact', head: true }).eq('status', 'Booked');
        let visitsQuery = supabase.from('visits').select('*', { count: 'exact', head: true }).eq('outcome', 'Pending').gt('scheduled_at', new Date().toISOString());
        let pipelineQuery = supabase.from('leads').select('status');

        if (role === 'agent' && agentId) {
            leadsQuery = leadsQuery.eq('assigned_agent_id', agentId);
            bookedLeadsQuery = bookedLeadsQuery.eq('assigned_agent_id', agentId);
            visitsQuery = visitsQuery.eq('agent_id', agentId);
            pipelineQuery = pipelineQuery.eq('assigned_agent_id', agentId);
        }

        const [
            { count: totalLeads, error: e1 },
            { count: bookedLeads, error: e2 },
            { count: upcomingVisits, error: e3 },
            { data: pipelineData, error: e4 }
        ] = await Promise.all([leadsQuery, bookedLeadsQuery, visitsQuery, pipelineQuery]);

        if (e1 || e2 || e3 || e4) {
            console.error("Supabase Query Error in Dashboard:", e1 || e2 || e3 || e4);
            throw (e1 || e2 || e3 || e4);
        }

        // Group pipeline statuses
        const pipelineCount = {};
        if (pipelineData) {
            for (const lead of pipelineData) {
                pipelineCount[lead.status] = (pipelineCount[lead.status] || 0) + 1;
            }
        }

        res.json({
            totalLeads: totalLeads || 0,
            bookedLeads: bookedLeads || 0,
            upcomingVisits: upcomingVisits || 0,
            pipeline: pipelineCount
        });
    } catch (err) {
        console.error("Dashboard error:", err);
        res.status(500).json({ error: err.message || 'Failed to fetch dashboard stats' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
