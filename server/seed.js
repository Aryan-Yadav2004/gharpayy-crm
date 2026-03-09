import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const firstNames = ['Aarav', 'Neha', 'Vihaan', 'Ananya', 'Vivaan', 'Diya', 'Aditya', 'Ishita', 'Arjun', 'Ria', 'Sai', 'Kavya', 'Reyansh', 'Sanya', 'Ayaan', 'Aisha', 'Krishna', 'Meera', 'Rohan', 'Sneha'];
const lastNames = ['Sharma', 'Patel', 'Kumar', 'Singh', 'Gupta', 'Verma', 'Reddy', 'Rao', 'Das', 'Nair', 'Joshi', 'Chauhan', 'Mehta', 'Bose', 'Yadav'];
const sources = ['Website Form', 'WhatsApp', 'Lead Form', 'Referral'];
const accommodations = ['Single Room', 'Double Sharing', 'Triple Sharing', 'Entire Flat/Appt'];
const lookingFors = ['boys pg', 'girls pg', 'coed/coliving'];
const statuses = ['New Lead', 'Contacted', 'Requirement Collected', 'Property Suggested', 'Visit Scheduled', 'Visit Completed', 'Booked', 'Lost'];
const properties = ['HSR Layout PG 1', 'BTM Paradise', 'Koramangala Co-live', 'Indiranagar Suites', 'Whitefield Executive PG'];

const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomElement = (arr) => arr[getRandomInt(0, arr.length - 1)];

// Generate a random date in the past up to ~30 days
const getRandomPastDate = (maxDays = 30) => {
    const d = new Date();
    d.setDate(d.getDate() - getRandomInt(0, maxDays));
    d.setHours(d.getHours() - getRandomInt(0, 23));
    d.setMinutes(d.getMinutes() - getRandomInt(0, 59));
    return d.toISOString();
};

async function seedData() {
    console.log("Starting data seed...");

    // 1. Get Agents
    const { data: agents, error: agentErr } = await supabase.from('agents').select('id, role');
    if (agentErr || !agents || agents.length === 0) {
        console.error("Failed to fetch agents. Ensure schema is populated.", agentErr);
        return;
    }
    const realAgents = agents.filter(a => a.role === 'agent');
    if (realAgents.length === 0) {
        console.error("No users with role 'agent' found.");
        return;
    }

    console.log(`Found ${realAgents.length} agents. Generating 500 leads...`);

    const leads = [];
    for (let i = 0; i < 500; i++) {
        const fname = getRandomElement(firstNames);
        const lname = getRandomElement(lastNames);
        const createdDate = getRandomPastDate(45);

        // Ensure interacted date is after created date
        const d1 = new Date(createdDate);
        const interactedDate = new Date(d1.getTime() + (Math.random() * (Date.now() - d1.getTime()))).toISOString();

        leads.push({
            name: `${fname} ${lname}`,
            email: `${fname.toLowerCase()}.${lname.toLowerCase()}${getRandomInt(1, 999)}@example.com`,
            phone: `+919${getRandomInt(100000000, 999999999)}`,
            source: getRandomElement(sources),
            status: getRandomElement(statuses),
            looking_for: getRandomElement(lookingFors),
            no_of_members: getRandomInt(1, 3),
            amenities: "WiFi, Food, AC",
            office_address: "Bangalore IT Park",
            accommodation: getRandomElement(accommodations),
            shift_date: new Date(Date.now() + getRandomInt(1, 30) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            assigned_agent_id: getRandomElement(realAgents).id,
            created_at: createdDate,
            updated_at: interactedDate,
            last_interacted_at: interactedDate
        });
    }

    // Insert leads in chunks to avoid overwhelming the REST API
    const chunkSize = 100;
    const insertedLeads = [];

    for (let i = 0; i < leads.length; i += chunkSize) {
        const chunk = leads.slice(i, i + chunkSize);
        console.log(`Inserting chunk ${i / chunkSize + 1} / ${Math.ceil(leads.length / chunkSize)}...`);

        const { data, error } = await supabase.from('leads').insert(chunk).select('id, status, assigned_agent_id, created_at');
        if (error) {
            console.error("Error inserting leads chunk:", error);
            return;
        }
        insertedLeads.push(...data);
    }

    console.log(`Inserted ${insertedLeads.length} leads successfully. Generating related visits...`);

    // Generate visits for leads that have a relevant status
    const visitLeads = insertedLeads.filter(l => ['Visit Scheduled', 'Visit Completed', 'Booked'].includes(l.status));

    const visits = [];
    for (const lead of visitLeads) {
        let outcome = 'Pending';
        if (lead.status === 'Visit Completed') outcome = 'Completed';
        if (lead.status === 'Booked') outcome = 'Completed';

        // Try to schedule the visit sometime slightly after creation
        const d = new Date(lead.created_at);
        d.setDate(d.getDate() + getRandomInt(1, 5));

        visits.push({
            lead_id: lead.id,
            agent_id: lead.assigned_agent_id,
            property_name: getRandomElement(properties),
            scheduled_at: d.toISOString(),
            outcome: outcome,
            created_at: lead.created_at,
            updated_at: lead.created_at
        });
    }

    if (visits.length > 0) {
        console.log(`Inserting ${visits.length} visits...`);
        for (let i = 0; i < visits.length; i += chunkSize) {
            const chunk = visits.slice(i, i + chunkSize);
            const { error } = await supabase.from('visits').insert(chunk);
            if (error) {
                console.error("Error inserting visits:", error);
            }
        }
    }

    console.log("Database seeding completed successfully!");
}

seedData();
