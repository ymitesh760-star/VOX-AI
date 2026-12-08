import { env } from '../config/env.js';

const sentWelcomeUsers = new Set();

function buildWelcomeHtml(name) {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#070B14;font-family:Inter,Arial,sans-serif;color:#f1f5f9;">
  <div style="max-width:560px;margin:32px auto;padding:32px;background:#0D1322;border:1px solid #1e293b;border-radius:16px;">
    <h1 style="margin:0 0 12px;font-size:22px;color:#60a5fa;">Welcome to VOX AI</h1>
    <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#cbd5e1;">
      Hi ${name},<br/><br/>
      Thank you for joining <strong>VOX AI – Voice-to-Action Productivity Assistant</strong>. Your workspace is ready to turn meetings and voice notes into structured action.
    </p>
    <ul style="margin:0 0 20px;padding-left:18px;font-size:14px;line-height:1.8;color:#cbd5e1;">
      <li><strong>Audio Transcription:</strong> Accurate speech-to-text with timestamps.</li>
      <li><strong>AI Insights:</strong> Key discussion points, decisions, and missing details.</li>
      <li><strong>Meeting Summaries:</strong> Concise executive overviews in seconds.</li>
      <li><strong>Task Management:</strong> Extracted action items synced to your Task Manager.</li>
    </ul>
    <p style="margin:0;font-size:13px;color:#94a3b8;">
      Thank you for choosing VOX AI.<br/>— The VOX AI Team
    </p>
  </div>
</body>
</html>`;
}

export async function sendWelcomeEmailIfFirstLogin(user) {
  if (!user?.id || !user?.email) {
    return { sent: false, reason: 'Missing verified user email.' };
  }
  if (sentWelcomeUsers.has(user.id)) {
    return { sent: false, reason: 'Welcome email already sent.' };
  }
  if (!env.resendApiKey) {
    console.warn('[Welcome Email] RESEND_API_KEY not configured; skipping email.');
    return { sent: false, reason: 'RESEND_API_KEY not configured.' };
  }

  const name =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email.split('@')[0];

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: env.welcomeEmailFrom,
      to: [user.email],
      subject: 'Welcome to VOX AI – Your Productivity Journey Starts Here!',
      html: buildWelcomeHtml(name)
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('[Welcome Email] Resend API error:', res.status, errText);
    return { sent: false, reason: `Resend API error ${res.status}` };
  }

  sentWelcomeUsers.add(user.id);
  console.log(`[Welcome Email] Sent to user ${user.id}`);
  return { sent: true };
}
