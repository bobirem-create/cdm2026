const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

exports.handler = async (event) => {
  if(event.httpMethod === 'OPTIONS') return { statusCode: 200 };
  if(event.httpMethod !== 'POST') return { statusCode: 405 };

  try {
    const { name, email, pronos } = JSON.parse(event.body);
    if(!name || !email || !pronos) return { statusCode: 400, body: JSON.stringify({ error: 'Données manquantes' }) };

    // Vérif doublon
    const { data: existing } = await supabase
      .from('participants').select('id').eq('email', email.toLowerCase()).maybeSingle();
    if(existing) return { statusCode: 409, body: JSON.stringify({ error: 'Email déjà inscrit' }) };

    const { error } = await supabase.from('participants').insert({
      name,
      email: email.toLowerCase(),
      pronos
    });
    if(error) throw error;

    // Compter le total pour la cagnotte
    const { count } = await supabase.from('participants').select('*', { count: 'exact', head: true });

    return { statusCode: 200, body: JSON.stringify({ ok: true, total: count }) };
  } catch(err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
