const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

exports.handler = async () => {
  try {
    const [{ data: participants, error: e1 }, { data: scores, error: e2 }] = await Promise.all([
      supabase.from('participants').select('id, name, pronos, created_at').order('created_at', { ascending: true }),
      supabase.from('official_scores').select('*'),
    ]);
    if(e1 || e2) throw e1 || e2;
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ participants: participants||[], scores: scores||[] })
    };
  } catch(err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
