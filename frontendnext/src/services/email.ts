import emailjs, { EmailJSResponseStatus } from "@emailjs/nodejs";

/**
 * EmailJS mailer — server side only (imported from "use server" actions).
 * Keys come from non-NEXT_PUBLIC_ env vars, so they never reach the browser.
 *
 * Setup: see .env.example. In the EmailJS dashboard → Account → Security,
 * turn ON "Allow EmailJS API for non-browser applications".
 */

/** Fields available inside the EmailJS template as {{name}}, {{email}}, {{message}} ... */
export type EnquiryEmail = {
  name: string;
  email: string;
  company?: string;
  service?: string;
  budget?: string;
  message: string;
  /** where the enquiry came from, e.g. "Contact page" */
  source: string;
};

function config() {
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;
  if (!serviceId || !templateId || !publicKey || !privateKey) return null;
  return { serviceId, templateId, publicKey, privateKey };
}

/** true when all four EMAILJS_* variables are set */
export const isEmailConfigured = () => config() !== null;

/** Sends one enquiry email. Throws if EmailJS is not configured or rejects the request. */
export async function sendEnquiryEmail(enquiry: EnquiryEmail): Promise<void> {
  const cfg = config();
  if (!cfg) throw new Error("EmailJS is not configured (EMAILJS_* env vars missing)");

  const params = {
    ...enquiry,
    company: enquiry.company || "—",
    service: enquiry.service || "—",
    budget: enquiry.budget || "—",
    reply_to: enquiry.email, // use {{reply_to}} as the template's Reply-To
    received_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
  };

  try {
    await emailjs.send(cfg.serviceId, cfg.templateId, params, {
      publicKey: cfg.publicKey,
      privateKey: cfg.privateKey,
    });
  } catch (err) {
    // EmailJS rejects with { status, text } — turn it into a readable Error for the logs
    if (err instanceof EmailJSResponseStatus) throw new Error(`EmailJS ${err.status}: ${err.text}`);
    throw err;
  }
}
