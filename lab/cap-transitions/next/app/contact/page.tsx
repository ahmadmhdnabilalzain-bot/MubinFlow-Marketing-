import { ROUTES } from '../../../shared/routes.js';

const contact = ROUTES[2];
export const metadata = { title: contact.title };

export default function Contact() {
  return (
    <>
      <h1>{contact.h1}</h1>
      <p className="lede">{contact.lede}</p>
      <dl className="facts">
        <dt>Studio</dt><dd>Atelier Demo, Dubai</dd>
        <dt>Email</dt>
        <dd><a href="mailto:hello@example.com">hello@example.com</a></dd>
        <dt>Hours</dt><dd>Sun to Thu, 9:00 to 18:00 GST</dd>
      </dl>
    </>
  );
}
