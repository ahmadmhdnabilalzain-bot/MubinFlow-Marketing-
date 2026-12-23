import { Card, Frame } from "../../../components/signup/frame";

// English only at launch (4wa): not a message key.
export const generateMetadata = async () => ({ title: "Thank you" });

export default function Thanks() {
  return <Frame title="Thank you"
    lead="Your sign-up has reached us.">
    <Card><p data-testid="thanks" className="app-t-body m-0">Thank you, we
      will be in touch. Nothing more is needed from you now.</p></Card>
  </Frame>;
}
