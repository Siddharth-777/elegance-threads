// api/clients.js
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Validate env
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY env var');
}

// Create Supabase client using service role key for server operations
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});

// CORS helper for Vercel Serverless
const setCors = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
};

export default async function handler(req, res) {
  setCors(res);

  if (req.method === 'OPTIONS') {
    // CORS preflight
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      // Fetch clients (ordered by newest)
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('client_id', { ascending: false });

      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const body = req.body;

      // Basic validation
      if (!body || !body.name) {
        return res.status(400).json({ error: 'Missing required field: name' });
      }

      // Accept body_measurements as JSON or string
      let measurements = null;
      if (body.body_measurements) {
        if (typeof body.body_measurements === 'string') {
          try {
            measurements = JSON.parse(body.body_measurements);
          } catch (e) {
            // store as raw string if parse fails
            measurements = body.body_measurements;
          }
        } else {
          measurements = body.body_measurements;
        }
      }

      const insertPayload = {
        name: body.name,
        contact_number: body.contact_number || null,
        email: body.email || null,
        body_measurements: measurements,
        style_preferences: body.style_preferences || null
      };

      const { data, error } = await supabase
        .from('clients')
        .insert(insertPayload)
        .select()
        .single();

      if (error) throw error;
      return res.status(201).json(data);
    }

    // Method not allowed
    res.setHeader('Allow', 'GET,POST,OPTIONS');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    return res.status(500).json({ error: err.message || String(err) });
  }
}
