import { Footer, Header } from "@/components/sections";
import { PollApp } from "@/components/PollApp";

export const metadata = {
  title: "2027 poll · Kioo Mtaani",
  description:
    "Pick where you are from on the map of Kenya and tell us who you support for MP, Senator, Governor and President in 2027. Live results by area.",
};

export default function PollPage() {
  return (
    <>
      <Header />
      <main id="top">
        <section className="poll-page">
          <div className="kicker">
            <span>Poll</span>August 2027 general election
          </div>
          <h2>Who are you backing?</h2>
          <p className="note" style={{ maxWidth: 680 }}>
            Tap your county, then your constituency, then say who you support for President,
            Governor, Senator and your MP. See how your area — and the whole country — is leaning,
            live. <strong>One response per person, from one place only.</strong>
          </p>
          <PollApp />
        </section>
      </main>
      <Footer />
    </>
  );
}
