const EMAIL_USER = "ismayilovf";
const EMAIL_DOMAIN = "outlook.com";

export const SOCIAL_LINKS = {
  linkedin: "https://www.linkedin.com/in/ismayilov24",
  github: "https://github.com/farid23-dev",
  telegram: "https://t.me/i_ferid",
  telegramHandle: "@i_ferid",
  whatsapp: "https://wa.me/994513019971",
  /** Prefer WhatsApp / contact form in UI; keep tel for rare intentional use. */
  phone: "tel:+994513019971",
  get email() {
    return `mailto:${EMAIL_USER}@${EMAIL_DOMAIN}`;
  },
};

/** Builds mailto without embedding a plain-text address in JSX source. */
export function openEmail() {
  window.location.href = SOCIAL_LINKS.email;
}
