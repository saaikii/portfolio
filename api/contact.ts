export default async function handler(req: any, res: any) {
  // CORS Headers for Vercel
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, email, message, websiteUrl, clientDate, clientTime } = req.body || {};

  // Honeypot spam protection check
  if (websiteUrl) {
    console.log(`[Honeypot Triggered] Spam submission blocked. Suppressing email.`);
    return res.status(200).json({
      success: true,
      message: "Message simulation successful (Demo Mode)."
    });
  }

  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email, and message are required fields" });
  }

  const resendApiKey = process.env.RESEND_API_KEY;

  if (!resendApiKey || resendApiKey.includes("YOUR_") || resendApiKey === "undefined") {
    console.log("No valid RESEND_API_KEY found. Simulating email send (Demo Mode).");
    return res.status(200).json({
      success: true,
      demo: true,
      message: "Message simulation successful (Demo Mode)."
    });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${resendApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "Portfolio Contact <onboarding@resend.dev>",
        to: "imadummy72@gmail.com",
        subject: `New Portfolio Message from ${name}`,
        html: `
          <div style="background-color: #fcfcfc; padding: 40px 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #1c1917; line-height: 1.5; -webkit-font-smoothing: antialiased;">
            <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e7e5e4; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);">
              
              <!-- Top Accent (Subtle Neutral Line) -->
              <div style="height: 3px; background-color: #1c1917;"></div>
              
              <div style="padding: 40px;">
                <!-- Logo / Header -->
                <div style="margin-bottom: 35px; border-bottom: 1px solid #f5f5f4; padding-bottom: 20px;">
                  <table cellpadding="0" cellspacing="0" border="0" style="width: 100%;">
                    <tr>
                      <td>
                        <span style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #78716c; font-weight: 600;">
                          PORTFOLIO INQUIRY // DIRECT
                        </span>
                      </td>
                      <td style="text-align: right;">
                        <span style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; color: #a8a29e;">
                          ${clientDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </td>
                    </tr>
                  </table>
                </div>

                <!-- Main Headline -->
                <h1 style="font-size: 28px; font-weight: 400; letter-spacing: -0.03em; margin: 0 0 30px 0; color: #1c1917; line-height: 1.2;">
                  A new message has arrived from <span style="font-weight: 600;">${name}</span>.
                </h1>

                <!-- Sender details -->
                <div style="background-color: #fafaf9; border: 1px solid #f5f5f4; border-radius: 6px; padding: 18px; margin-bottom: 30px;">
                  <table cellpadding="0" cellspacing="0" border="0" style="width: 100%;">
                    <tr>
                      <td style="padding-bottom: 8px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #78716c; width: 100px;">
                        Sender
                      </td>
                      <td style="padding-bottom: 8px; font-size: 14px; font-weight: 500; color: #1c1917;">
                        ${name}
                      </td>
                    </tr>
                    <tr>
                      <td style="padding-bottom: 8px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #78716c;">
                        Email
                      </td>
                      <td style="padding-bottom: 8px; font-size: 14px; color: #2563eb;">
                        <a href="mailto:${email}" style="color: #2563eb; text-decoration: none; border-bottom: 1px solid rgba(37, 99, 235, 0.3); font-weight: 500;">${email}</a>
                      </td>
                    </tr>
                    <tr>
                      <td style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #78716c;">
                        Received
                      </td>
                      <td style="font-size: 14px; color: #57534e;">
                        ${clientTime || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })}
                      </td>
                    </tr>
                  </table>
                </div>

                <!-- Message Content -->
                <div style="margin-bottom: 35px;">
                  <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #78716c; margin-bottom: 12px;">
                    Message
                  </div>
                  <div style="font-family: Georgia, Cambria, 'Times New Roman', Times, serif; font-size: 16px; line-height: 1.7; color: #292524; white-space: pre-wrap; font-style: italic; background-color: #ffffff; border-left: 3px solid #e7e5e4; padding-left: 20px; margin: 0;">${message}</div>
                </div>

                <!-- Reply CTA -->
                <div style="margin-top: 35px; border-top: 1px solid #f5f5f4; padding-top: 25px; text-align: center;">
                  <a href="mailto:${email}?subject=Re:%20Portfolio%20Inquiry" style="display: inline-block; background-color: #1c1917; color: #ffffff; font-size: 12px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; text-transform: uppercase; letter-spacing: 0.12em; font-weight: 600; padding: 14px 28px; text-decoration: none; border-radius: 4px;">
                    Open Reply Email
                  </a>
                </div>

              </div>

              <!-- Minimal Neutral Footer -->
              <div style="background-color: #fafaf9; border-top: 1px solid #e7e5e4; padding: 24px; text-align: center;">
                <p style="font-size: 11px; color: #78716c; margin: 0; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; text-transform: uppercase; letter-spacing: 0.05em; line-height: 1.6;">
                  Secure Direct Channel &bull; Designed by Rafael
                </p>
              </div>

            </div>
          </div>
        `
      })
    });

    const data = await response.json();

    if (response.ok) {
      return res.status(200).json({ success: true, data });
    } else {
      console.error("Resend API error response:", data);
      return res.status(response.status).json({ error: data.message || "Failed to send email via Resend" });
    }
  } catch (error: any) {
    console.error("Error sending email via Resend:", error);
    return res.status(500).json({ error: "Internal server error while sending email" });
  }
}
