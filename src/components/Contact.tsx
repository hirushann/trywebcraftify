import { contact } from "@/data/site";

export const waLink = (number: string, text?: string) =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** Every contact value that is filled in, as links. Empty values are left out. */
export function contactLinks() {
  return [
    contact.whatsapp && { label: "WhatsApp", value: `+${contact.whatsapp}`, href: waLink(contact.whatsapp) },
    contact.email && { label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    contact.phone && { label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/[^+\d]/g, "")}` },
    contact.address && { label: "Address", value: contact.address, href: null },
    contact.linkedin && { label: "LinkedIn", value: "LinkedIn", href: contact.linkedin },
    contact.facebook && { label: "Facebook", value: "Facebook", href: contact.facebook },
    contact.instagram && { label: "Instagram", value: "Instagram", href: contact.instagram },
  ].filter(Boolean) as { label: string; value: string; href: string | null }[];
}
