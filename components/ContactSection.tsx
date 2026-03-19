import { getContactInfoContent } from "@/lib/content";

type ContactSectionProps = {
  id?: string;
  title?: string;
  description?: string;
  idPrefix?: string;
};

export default async function ContactSection({
  id,
  title = "CONTACT",
  description = "Direct line for bookings and collaborations. Drop a message and we will get back to you.",
  idPrefix = "contact",
}: ContactSectionProps) {
  const contactInfo = await getContactInfoContent();

  return (
    <section id={id} className="contact-section">
      <div className="section-pad contact-grid">
        <div className="contact-info-panel">
          <p className="eyebrow">BOOKINGS / COLLABS / PROJECTS</p>
          <h2 className="section-title dark">{title}</h2>
          <p className="contact-lede">{description}</p>

          <div className="contact-meta">
            <div>
              <p className="contact-meta-label">EMAIL</p>
              <a className="contact-meta-value" href={`mailto:${contactInfo.email}`}>
                {contactInfo.email}
              </a>
            </div>
            <div>
              <p className="contact-meta-label">INSTAGRAM</p>
              <a
                className="contact-meta-value"
                href={contactInfo.instagramHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {contactInfo.instagramHandle}
              </a>
            </div>
            <p className="contact-caption">
              {contactInfo.inquiryLine} : {contactInfo.email}
            </p>
          </div>
        </div>

        <form
          className="contact-form-panel"
          action={`mailto:${contactInfo.email}`}
          method="post"
          encType="text/plain"
        >
          <div className="contact-field">
            <label htmlFor={`${idPrefix}-name`}>
              Name / Company <span>(required)</span>
            </label>
            <input id={`${idPrefix}-name`} name="name" type="text" required placeholder="YOUR NAME OR COMPANY" />
          </div>

          <div className="contact-field">
            <label htmlFor={`${idPrefix}-email`}>
              Email <span>(required)</span>
            </label>
            <input id={`${idPrefix}-email`} name="email" type="email" required placeholder="YOUR@EMAIL.COM" />
          </div>

          <div className="contact-field">
            <label htmlFor={`${idPrefix}-message`}>
              Message <span>(required)</span>
            </label>
            <textarea
              id={`${idPrefix}-message`}
              name="message"
              rows={5}
              required
              placeholder="TELL US ABOUT THE PROJECT, DATE, OR COLLAB IDEA"
            />
          </div>

          <button className="contact-submit" type="submit">
            SEND INQUIRY
          </button>
        </form>
      </div>
    </section>
  );
}
