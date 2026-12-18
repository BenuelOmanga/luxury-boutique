import { site } from "@/lib/site";

export function whatsappUrl(text?: string) {
  const base = `https://wa.me/${site.contacts.whatsappNumber}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/**
 * A contact or social link. While the contacts are imaginary (demo), it is
 * shown as plain text so nobody is sent to a real stranger's number or page.
 */
export function ContactLink({
  href,
  children,
  className = "underline-offset-4 hover:underline",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  if (!site.contactsAreReal) return <span className={className.replace(/hover:\S+/g, "")}>{children}</span>;
  const external = href.startsWith("http");
  return (
    <a href={href} className={className} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {children}
    </a>
  );
}
