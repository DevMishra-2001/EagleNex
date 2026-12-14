"use server";

import { CONTACT_LIMITS as L } from "@/constants/contact";
import { isEmailConfigured, sendEnquiryEmail, type EnquiryEmail } from "@/services/email";
import type { ContactFormState } from "@/types";
import { isBlank, isEmail, readField } from "@/utils/validation";

const THANKS = "Thanks! We'll be in touch within 24 hours.";
const FAILED = "Something went wrong sending your message. Please email us directly.";

// Optional extra channel: POST the enquiry as JSON to CONTACT_WEBHOOK_URL (Slack, Zapier, Make, n8n, CRM...)
async function postWebhook(msg: EnquiryEmail) {
  const url = process.env.CONTACT_WEBHOOK_URL;
  if (!url) return;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...msg, text: `New enquiry from ${msg.name} <${msg.email}>\n${msg.message}`, receivedAt: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
}

/** Emails the enquiry via EmailJS (+ webhook if set). Throws when no channel is configured in production. */
async function deliver(msg: EnquiryEmail) {
  const hasWebhook = Boolean(process.env.CONTACT_WEBHOOK_URL);
  if (!isEmailConfigured() && !hasWebhook) {
    if (process.env.NODE_ENV === "production") throw new Error("No contact delivery channel configured");
    console.info("[contact] EmailJS/webhook not configured (dev), enquiry not sent:", msg.email);
    return;
  }
  await Promise.all([isEmailConfigured() ? sendEnquiryEmail(msg) : null, postWebhook(msg)]);
}

/** Full enquiry form on /contact; used with useActionState */
export async function submitContact(_prev: ContactFormState, form: FormData): Promise<ContactFormState> {
  // honeypot: real users never fill this hidden field
  if (readField(form, "website")) return { status: "success", message: THANKS };

  const values = {
    name: readField(form, "name", L.name),
    email: readField(form, "email", L.email),
    company: readField(form, "company", L.company),
    service: readField(form, "service", 100),
    budget: readField(form, "budget", 100),
    message: readField(form, "message", L.message),
  };

  const errors: ContactFormState["errors"] = {};
  if (isBlank(values.name)) errors.name = "Please tell us your name.";
  if (!isEmail(values.email)) errors.email = "Please enter a valid email address.";
  if (values.message.length < L.minMessage) errors.message = `Please add a few more details (at least ${L.minMessage} characters).`;
  if (Object.keys(errors).length) return { status: "error", message: "Please fix the highlighted fields.", errors, values };

  try {
    await deliver({ ...values, source: "Contact page" });
  } catch (err) {
    console.error("[contact] delivery failed", err);
    return { status: "error", message: FAILED, values };
  }
  return { status: "success", message: THANKS };
}

/** Email-only quick form in the home page CTA; used with useActionState */
export async function submitQuickContact(_prev: ContactFormState, form: FormData): Promise<ContactFormState> {
  if (readField(form, "website")) return { status: "success", message: THANKS };

  const email = readField(form, "email", L.email);
  if (!isEmail(email)) {
    return { status: "error", message: "Please enter a valid email address.", errors: { email: "Please enter a valid email address." }, values: { email } };
  }

  try {
    await deliver({
      name: "Website visitor",
      email,
      message: "Requested a free consultation from the home page. Please reach out with a plan and a quote.",
      source: "Home page quick form",
    });
  } catch (err) {
    console.error("[contact] quick delivery failed", err);
    return { status: "error", message: FAILED, values: { email } };
  }
  return { status: "success", message: THANKS };
}
