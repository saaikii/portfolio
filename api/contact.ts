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

  const { name, email, message, websiteUrl } = req.body || {};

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
          <div style="background-color: #09090b; padding: 40px 20px; min-height: 100%; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f4f4f5; text-rendering: optimizeLegibility; -webkit-font-smoothing: antialiased;">
            <div style="max-width: 580px; margin: 0 auto; background-color: #18181b; border: 1px solid #27272a; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);">
              
              <!-- Premium Color Accent Bar at the Top -->
              <div style="height: 4px; background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);"></div>
              
              <div style="padding: 35px 35px 30px 35px;">
                <!-- Header Section -->
                <div style="margin-bottom: 30px;">
                  <div style="display: inline-block; padding: 4px 10px; background-color: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); border-radius: 9999px; margin-bottom: 16px;">
                    <span style="font-size: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; text-transform: uppercase; letter-spacing: 0.15em; color: #60a5fa; font-weight: 600;">
                      ● Direct Connection
                    </span>
                  </div>
                  <h1 style="font-size: 24px; font-weight: 700; letter-spacing: -0.02em; margin: 0; color: #ffffff; line-height: 1.2;">
                    New Message Received
                  </h1>
                  <p style="font-size: 13px; color: #a1a1aa; margin: 8px 0 0 0; font-weight: 300;">
                    Someone reached out via your digital portfolio contact form.
                  </p>
                </div>
                
                <!-- Separator -->
                <div style="height: 1px; background-color: #27272a; margin-bottom: 25px;"></div>
                
                <!-- Metadata / Sender info Grid -->
                <table cellpadding="0" cellspacing="0" border="0" style="width: 100%; margin-bottom: 25px;">
                  <tr>
                    <td style="padding-bottom: 15px; width: 50%;">
                      <div style="font-size: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; text-transform: uppercase; letter-spacing: 0.1em; color: #71717a; margin-bottom: 4px;">
                        Sender Name
                      </div>
                      <div style="font-size: 14px; font-weight: 600; color: #f4f4f5;">
                        ${name}
                      </div>
                    </td>
                    <td style="padding-bottom: 15px; width: 50%;">
                      <div style="font-size: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; text-transform: uppercase; letter-spacing: 0.1em; color: #71717a; margin-bottom: 4px;">
                        Email Address
                      </div>
                      <div style="font-size: 14px; font-weight: 600; color: #3b82f6;">
                        <a href="mailto:${email}" style="color: #3b82f6; text-decoration: none; border-bottom: 1px dotted rgba(59, 130, 246, 0.5);">${email}</a>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td colspan="2" style="padding-top: 10px;">
                      <div style="font-size: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; text-transform: uppercase; letter-spacing: 0.1em; color: #71717a; margin-bottom: 4px;">
                        Received Timestamp
                      </div>
                      <div style="font-size: 13px; color: #a1a1aa;">
                        ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })}
                      </div>
                    </td>
                  </tr>
                </table>
                
                <!-- Message Box Section -->
                <div style="background-color: #09090b; border: 1px solid #27272a; border-radius: 12px; padding: 20px; margin-bottom: 30px;">
                  <div style="font-size: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; text-transform: uppercase; letter-spacing: 0.1em; color: #71717a; margin-bottom: 12px; border-bottom: 1px solid #18181b; padding-bottom: 8px;">
                    Inquiry Message
                  </div>
                  <div style="font-size: 14px; line-height: 1.6; color: #e4e4e7; white-space: pre-wrap; font-weight: 300;">${message}</div>
                </div>
                
                <!-- Quick Reply Action -->
                <div style="text-align: center; margin-bottom: 15px;">
                  <a href="mailto:${email}?subject=Re:%20Portfolio%20Inquiry" style="display: inline-block; background-color: #ffffff; color: #09090b; font-weight: 600; font-size: 11px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; text-transform: uppercase; letter-spacing: 0.12em; padding: 12px 24px; border-radius: 8px; text-decoration: none;">
                    Quick Reply
                  </a>
                </div>
                
              </div>
              
              <!-- Footer Info -->
              <div style="background-color: #09090b; border-top: 1px solid #27272a; padding: 20px; text-align: center;">
                <p style="font-size: 11px; color: #71717a; margin: 0; font-weight: 300; line-height: 1.5;">
                  This communication was routed automatically via your website's contact interface.<br/>
                  © ${new Date().getFullYear()} Rafael Portfolio. All rights reserved.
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
