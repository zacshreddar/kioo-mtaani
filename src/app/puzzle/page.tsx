import { Footer, Header } from "@/components/sections";
import { PuzzleExperience } from "@/components/Puzzle";
import { PUZZLES } from "@/lib/puzzles";

export const metadata = {
  title: "Jigsaw · Kioo Mtaani",
  description:
    "Piece together a new Nairobi picture every time — then send in your own photo for Photos of the Week.",
};

export default function PuzzlePage() {
  return (
    <>
      <Header />
      <main id="top">
        <section className="puzzle-page">
          <div className="kicker">
            <span>Play</span>Kioo jigsaw
          </div>
          <h2>Piece it together</h2>
          <p className="note" style={{ maxWidth: 640 }}>
            Drag each piece onto the board. It clicks into place when it is close
            enough. Finish the picture and you can send us a photo of your own
            for Photos of the Week.
          </p>
          <PuzzleExperience images={PUZZLES} />
        </section>
      </main>
      <Footer />
    </>
  );
}
