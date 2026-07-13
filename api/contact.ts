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

  const { name, email, message } = req.body || {};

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
          <div style="font-family: sans-serif; padding: 20px; color: #1f2937; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; rounded: 12px;">
            <h2 style="color: #facc15; border-bottom: 1px solid #f3f4f6; padding-bottom: 10px; font-weight: 500;">New Contact Form Submission</h2>
            <p style="margin-top: 15px;"><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> <a href="mailto:${email}" style="color: #06b6d4;">${email}</a></p>
            <div style="margin-top: 20px; padding: 15px; background-color: #f9fafb; border-radius: 8px; border: 1px solid #f3f4f6;">
              <p style="margin-top: 0; font-weight: 600; color: #4b5563;">Message:</p>
              <p style="white-space: pre-wrap; margin-bottom: 0; line-height: 1.5; color: #374151;">${message}</p>
            </div>
            <p style="font-size: 11px; color: #9ca3af; margin-top: 30px; border-top: 1px solid #f3f4f6; padding-top: 15px;">
              This email was sent from your portfolio website's contact form.
            </p>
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
