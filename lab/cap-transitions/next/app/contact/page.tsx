import { ROUTES } from '../../../shared/routes.js';

const contact = ROUTES[2];
export const metadata = { title: contact.title };

export default function Contact() {
  return (
    <>
      <p className="kicker fade">{contact.no} / {contact.label}</p>
      <h1 data-split>{contact.h1}</h1>
      <p className="lede fade">{contact.lede}</p>
      <a className="mail fade" href="mailto:hello@example.com">
        <span>hello@example.com</span>
      </a>
      <dl className="facts fade">
        <dt>Studio</dt><dd>Atelier Demo, Dubai</dd>
        <dt>Hours</dt><dd>Sun to Thu, 9:00 to 18:00 GST</dd>
      </dl>
    </>
  );
}
