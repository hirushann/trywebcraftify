import { contact, LIVE } from "@/data/site";

/** Only on staging, and only while there is no way to reach us yet. */
export default function StagingStrip() {
  if (LIVE || contact.email || contact.whatsapp) return null;
  return (
    <p
      style={{
        background: "var(--orange)",
        color: "var(--navy)",
        fontWeight: 700,
        fontSize: 17,
        borderRadius: 999,
        padding: "10px 22px",
        maxWidth: "max-content",
      }}
    >
      Add your email and WhatsApp in src/data/site.ts
    </p>
  );
}
