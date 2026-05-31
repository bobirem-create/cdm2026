const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

exports.handler = async (event) => {
  if(event.httpMethod === 'OPTIONS') return { statusCode: 200 };
  if(event.httpMethod !== 'POST') return { statusCode: 405 };

  try {
    const { adminKey, mid, h, a, w } = JSON.parse(event.body);
    if(adminKey !== process.env.ADMIN_KEY) return { statusCode: 401, body: JSON.stringify({ error: 'Non autorisé' }) };

    if(h === '' || h === null || h === undefined) {
      // Suppression du score
      await supabase.from('official_scores').delete().eq('mid', mid);
    } else {
      await supabase.from('official_scores').upsert({ mid, h: +h, a: +a, w: w||null }, { onConflict: 'mid' });
    }

    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch(err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
