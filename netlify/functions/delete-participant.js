const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

exports.handler = async (event) => {
  if(event.httpMethod === 'OPTIONS') return { statusCode: 200 };
  if(event.httpMethod !== 'POST') return { statusCode: 405 };

  try {
    const { adminKey, email } = JSON.parse(event.body);
    if(adminKey !== process.env.ADMIN_KEY) return { statusCode: 401, body: JSON.stringify({ error: 'Non autorisé' }) };

    const { error } = await supabase.from('participants').delete().eq('email', email);
    if(error) throw error;

    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch(err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
