import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  try {
    const { name, email, company, service, message } = await req.json();

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.office365.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: { ciphers: "SSLv3" },
    });

    await transporter.sendMail({
      from: `"Niolla Website" <${process.env.SMTP_USER}>`,
      to: "contact@niolla.tech",
      replyTo: email,
      subject: `New Quote Request — ${service || "General Inquiry"} from ${name}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0a0a0e;color:#fff;border-radius:12px;overflow:hidden;">
          <div style="background:#111;padding:28px 32px;border-bottom:1px solid #222;">
            <h2 style="margin:0;font-size:20px;font-weight:800;color:#fff;">New Quote Request</h2>
            <p style="margin:6px 0 0;color:#888;font-size:13px;">Received from niolla.tech contact form</p>
          </div>
          <div style="padding:32px;">
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:10px 0;border-bottom:1px solid #1a1a1a;color:#888;font-size:12px;width:140px;text-transform:uppercase;letter-spacing:1px;">Name</td><td style="padding:10px 0;border-bottom:1px solid #1a1a1a;color:#fff;font-size:14px;">${name}</td></tr>
              <tr><td style="padding:10px 0;border-bottom:1px solid #1a1a1a;color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Email</td><td style="padding:10px 0;border-bottom:1px solid #1a1a1a;color:#fff;font-size:14px;"><a href="mailto:${email}" style="color:#fff;">${email}</a></td></tr>
              ${company ? `<tr><td style="padding:10px 0;border-bottom:1px solid #1a1a1a;color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Company</td><td style="padding:10px 0;border-bottom:1px solid #1a1a1a;color:#fff;font-size:14px;">${company}</td></tr>` : ""}
              ${service ? `<tr><td style="padding:10px 0;border-bottom:1px solid #1a1a1a;color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Service</td><td style="padding:10px 0;border-bottom:1px solid #1a1a1a;color:#fff;font-size:14px;">${service}</td></tr>` : ""}
            </table>
            <div style="margin-top:24px;">
              <p style="color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1px;margin:0 0 10px;">Project Details</p>
              <div style="background:#111;border:1px solid #1a1a1a;border-radius:8px;padding:16px;color:#ddd;font-size:14px;line-height:1.7;white-space:pre-wrap;">${message}</div>
            </div>
          </div>
          <div style="background:#111;padding:18px 32px;text-align:center;border-top:1px solid #222;">
            <p style="margin:0;color:#555;font-size:11px;">Niolla Website · contact@niolla.tech</p>
          </div>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json({ error: "Failed to send. Please try again." }, { status: 500 });
  }
}
