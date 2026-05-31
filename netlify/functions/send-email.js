const { Resend } = require('resend');

exports.handler = async (event) => {
  if(event.httpMethod === 'OPTIONS') return { statusCode: 200 };
  if(event.httpMethod !== 'POST') return { statusCode: 405 };

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { name, email, nb, cagnotte, recap } = JSON.parse(event.body);

    const recapHtml = recap.replace(/\n/g, '<br>').replace(/———/g, '<hr style="border:1px solid #333">');

    // Mail au participant
    await resend.emails.send({
      from: 'Paris CDM 2026 <onboarding@resend.dev>',
      to: email,
      subject: '✅ Confirmation inscription — Paris CDM 2026',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0A0E1A;color:#E8EAF0;padding:30px;border-radius:12px">
          <h1 style="color:#FFB800;font-size:28px;margin-bottom:4px">🏆 Paris CDM 2026</h1>
          <p style="color:#8892A4;margin-top:0">Votre inscription est confirmée !</p>
          <hr style="border:1px solid rgba(255,184,0,0.2);margin:20px 0">
          <h2 style="color:#E8EAF0">Bonjour ${name} 👋</h2>
          <p>Votre inscription au jeu de pronostics de la <strong>Coupe du Monde 2026</strong> a bien été enregistrée.</p>
          <table style="width:100%;border-collapse:collapse;margin:20px 0">
            <tr style="border-bottom:1px solid rgba(255,255,255,0.1)">
              <td style="padding:10px;color:#8892A4">Mise</td>
              <td style="padding:10px;color:#FFB800;font-weight:bold">10 €</td>
            </tr>
            <tr style="border-bottom:1px solid rgba(255,255,255,0.1)">
              <td style="padding:10px;color:#8892A4">Participants inscrits</td>
              <td style="padding:10px;font-weight:bold">${nb}</td>
            </tr>
            <tr>
              <td style="padding:10px;color:#8892A4">Cagnotte actuelle</td>
              <td style="padding:10px;color:#FFB800;font-weight:bold">${cagnotte} €</td>
            </tr>
          </table>
          <div style="background:rgba(255,184,0,0.08);border:1px solid rgba(255,184,0,0.2);border-radius:8px;padding:16px;margin:20px 0">
            <strong style="color:#FFB800">Règles :</strong><br><br>
            🎯 3 points pour un score exact<br>
            ✅ 1 point pour le bon résultat<br>
            ⚡ En élim : + qualifier la bonne équipe en cas de nul<br><br>
            <strong>Distribution :</strong><br>
            • &lt; 15 inscrits : 1er = 80 %, 2e = 20 %<br>
            • ≥ 15 inscrits : 1er = 80 %, 2e = 15 %, 3e = 5 %
          </div>
          <h3 style="color:#FFB800;margin-top:30px">📋 Vos pronostics</h3>
          <div style="background:#111827;border-radius:8px;padding:16px;font-family:monospace;font-size:13px;line-height:1.8;color:#E8EAF0">
            ${recapHtml}
          </div>
          <p style="color:#8892A4;font-size:12px;margin-top:30px">Bonne chance ! 🏆</p>
        </div>`,
    });

    // Mail à l'organisateur
    await resend.emails.send({
      from: 'Paris CDM 2026 <onboarding@resend.dev>',
      to: 'luksal@orange.fr',
      subject: `[CDM 2026] Nouvelle inscription — ${name}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px">
          <h2>🏆 Nouvelle inscription CDM 2026</h2>
          <p><strong>Nom :</strong> ${name}<br>
          <strong>Email :</strong> ${email}<br>
          <strong>Date :</strong> ${new Date().toLocaleString('fr-FR')}<br>
          <strong>Total inscrits :</strong> ${nb}<br>
          <strong>Cagnotte :</strong> ${cagnotte} €</p>
        </div>`,
    });

    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch(err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
