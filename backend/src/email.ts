import nodemailer from "nodemailer";
import { assertEmailConfigured, config } from "./config.js";

export async function sendOnboardingEmail(email: string, token: string) {
  const smtp = assertEmailConfigured();
  const onboardingUrl = `${config.frontendUrl}/onboard?token=${encodeURIComponent(token)}`;
  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: {
      user: smtp.user,
      pass: smtp.pass
    }
  });

  const message = {
    from: smtp.from,
    to: email,
    subject: "Finish setting up your duoLingue account",
    text: `Welcome to duoLingue.\n\nSet your password here: ${onboardingUrl}\n\nThis link expires in 24 hours.`,
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.5;color:#20312f">
        <h1>Welcome to duoLingue</h1>
        <p>Set your password to finish onboarding. This link expires in 24 hours.</p>
        <p><a href="${onboardingUrl}" style="background:#4aa3a2;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Finish onboarding</a></p>
        <p>If the button does not work, copy this URL:</p>
        <p>${onboardingUrl}</p>
      </div>
    `
  };

  await transporter.sendMail(message);
  return { onboardingUrl };
}
