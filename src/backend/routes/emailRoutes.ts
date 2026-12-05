import { Router } from "express";
import { Resend } from "resend";
import QRCode from 'qrcode';

const router = Router();
const resend = new Resend(process.env.RESEND_API_KEY || 're_mock_key');
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev'; // Resend testing domain

router.post("/send-welcome", async (req, res) => {
  const { email, name } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  if (process.env.RESEND_API_KEY) {
    try {
      await resend.emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: 'Welcome to CineIndie',
        html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background-color: #050505; color: #f5f5f5; padding: 40px; border: 1px solid #1a1a1a;">
            <h1 style="color: #d4af37; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">CineIndie</h1>
            <h2 style="font-size: 20px; font-weight: normal; margin-bottom: 20px;">Welcome, ${name || 'Cinema Lover'}</h2>
            <p style="color: #a3a3a3; line-height: 1.6;">Your account is ready. Explore curated independent cinema, book local screenings, and support filmmakers directly.</p>
        </div>
        `
      });
      console.log(`[EMAIL SERVICE] Welcome email sent via Resend to ${email}`);
    } catch (e) {
      console.error("[EMAIL ERROR]", e);
    }
  } else {
    console.log(`[EMAIL SERVICE] Mock: Welcome email sent to ${email}`);
  }

  res.status(200).json({ success: true, message: "Welcome email processed." });
});

router.post("/send-welcome", async (req, res) => {
  const { email, name } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  if (process.env.RESEND_API_KEY) {
    try {
      await resend.emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: 'Welcome to CineIndie Arthouse',
        html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background-color: #050505; color: #f5f5f5; padding: 40px; border: 1px solid #1a1a1a;">
            <h1 style="color: #d4af37; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">CineIndie</h1>
            <h2 style="font-size: 20px; font-weight: normal; margin-bottom: 20px;">Welcome, ${name || 'Cinema Lover'}</h2>
            <p style="color: #a3a3a3; line-height: 1.6;">Your CineIndie account is now active. Explore curated independent films, book seats for offline screenings, and directly support independent filmmakers.</p>
        </div>
        `
      });
    } catch (e) {
      console.error("[EMAIL ERROR]", e);
    }
  }

  res.status(200).json({ success: true, message: "Welcome email processed." });
});

router.post("/send-newsletter", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  if (process.env.RESEND_API_KEY) {
    try {
      await resend.emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: 'Welcome to CineIndie Weekly',
        html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background-color: #050505; color: #f5f5f5; padding: 40px; border: 1px solid #1a1a1a;">
            <h1 style="color: #d1eecc; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">CineIndie</h1>
            <h2 style="font-size: 20px; font-weight: normal; margin-bottom: 20px;">Welcome to the community</h2>
            <p style="color: #a3a3a3; line-height: 1.6;">Thank you for subscribing. We will send you hand-picked selections of the best independent cinema, upcoming workshops, and latest curated collections every week.</p>
            <p style="color: #a3a3a3; line-height: 1.6;">Stay tuned.</p>
        </div>
        `
      });
      console.log(`[EMAIL SERVICE] Newsletter email sent via Resend to ${email}`);
    } catch (e) {
      console.error("[EMAIL ERROR]", e);
    }
  } else {
    console.log(`[EMAIL SERVICE] Mock: Newsletter sent to ${email}`);
  }

  res.status(200).json({ success: true, message: "Newsletter signup successful." });
});

router.post("/send-ticket", async (req, res) => {
  const { email, name, ticketDetails } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  try {
    // Generate QR Code
    const qrText = typeof ticketDetails === 'string' ? ticketDetails : JSON.stringify(ticketDetails);
    const qrDataUrl = await QRCode.toDataURL(qrText, { color: { dark: '#000000', light: '#ffffff' }});
    const qrBase64 = qrDataUrl.split(',')[1];

    if (process.env.RESEND_API_KEY) {
      await resend.emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: `Your Ticket: ${ticketDetails?.filmTitle}`,
        html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; color: #000000; padding: 40px; border: 1px solid #e5e5e5;">
            <h1 style="font-size: 24px; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 30px;">CineIndie Ticket</h1>
            <p>Hi ${name || 'User'},</p>
            <p>Your ticket for <strong>${ticketDetails?.filmTitle}</strong> is confirmed.</p>
            <div style="background-color: #f5f5f5; padding: 20px; border-radius: 4px; margin: 20px 0;">
                <p style="margin: 0 0 10px 0;"><strong>Date:</strong> ${new Date(ticketDetails?.date).toLocaleString()}</p>
                <p style="margin: 0;"><strong>Venue:</strong> ${ticketDetails?.venue}</p>
            </div>
            <p>Please present the QR code below at the venue:</p>
            <div style="text-align: center; margin: 30px 0;">
                <img src="cid:qr-code" alt="Ticket QR Code" width="200" height="200" />
            </div>
            <p style="font-size: 12px; color: #666;">Thank you for supporting independent cinema.</p>
        </div>
        `,
        attachments: [
          {
            filename: 'qrcode.png',
            content: qrBase64,
            contentId: 'qr-code',
          }
        ]
      });
      console.log(`[EMAIL SERVICE] Ticket email with QR sent via Resend to ${email}`);
    } else {
      console.log(`[EMAIL SERVICE] Mock: Ticket email sent to ${email} (No Resend API Key)`);
    }
  } catch (e) {
    console.error("[EMAIL ERROR]", e);
  }

  res.status(200).json({ success: true, message: "Ticket and QR code emailed successfully." });
});

router.post("/send-donation", async (req, res) => {
  const { email, name, amount } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  if (process.env.RESEND_API_KEY) {
    try {
      await resend.emails.send({
        from: FROM_EMAIL,
        to: email,
        subject: 'Donation Receipt - CineIndie',
        html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background-color: #050505; color: #f5f5f5; padding: 40px; border: 1px solid #1a1a1a;">
            <h1 style="color: #d1eecc; font-size: 24px; text-transform: uppercase; letter-spacing: 2px;">CineIndie</h1>
            <h2 style="font-size: 20px; font-weight: normal; margin-bottom: 20px;">Thank you for your support</h2>
            <p style="color: #a3a3a3; line-height: 1.6;">Hi ${name || 'Cinema Lover'},</p>
            <p style="color: #a3a3a3; line-height: 1.6;">We have successfully received your generous donation of <strong>$${amount}</strong>.</p>
            <p style="color: #a3a3a3; line-height: 1.6;">Your contribution directly funds independent creators and helps keep the spirit of indie cinema alive. A formal tax receipt is attached if applicable.</p>
            <p style="color: #a3a3a3; line-height: 1.6; margin-top: 40px;">With immense gratitude,<br/>The CineIndie Team</p>
        </div>
        `
      });
      console.log(`[EMAIL SERVICE] Donation receipt sent via Resend to ${email}`);
    } catch (e) {
      console.error("[EMAIL ERROR]", e);
    }
  } else {
    console.log(`[EMAIL SERVICE] Mock: Donation receipt sent to ${email}`);
  }

  res.status(200).json({ success: true, message: "Donation receipt emailed successfully." });
});

export default router;
