
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

export function ContactSection() {
  return (
    <section className="contact-section" id="contact">
      <div className="section-shell contact-inner">
        <div>
          <span className="eyebrow">Start a conversation</span>
          <h2 className="section-heading">
            Let&apos;s make something happen.
          </h2>
          <p className="section-copy">
            Connect with The 5th Avenue and be part of the conversation.
          </p>
        </div>

        <Link
          className="button button-light"
          href={siteConfig.contactPhoneHref}
        >
          Call us
        </Link>
      </div>
    </section>
  );
}
