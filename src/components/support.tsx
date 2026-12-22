import { CopyNumber, ThanksForm } from "@/components/support-forms";
import { PhotoSlideshow, type FeaturedPhoto } from "@/components/PhotoSlideshow";
import { SITE } from "@/lib/site";

/* ------------------------- 04 · support the page ------------------------- */
export function SupportSection() {
  return (
    <section id="support">
      <div className="kicker">
        <span>04</span>Support the page
      </div>
      <h2>Keep Kioo Mtaani going</h2>
      <p>
        The magazine, the mixes and the stories from the mtaa are free for
        everyone. If they made your day, you can put a little back.
      </p>

      <div className="support-card">
        <div className="support-label">Pochi la Biashara</div>
        <div className="support-number">{SITE.pochiDisplay}</div>
        <CopyNumber value={SITE.pochi} />
        <ol className="support-steps">
          <li>
            Open <strong>M-PESA</strong> and choose <strong>Lipa na M-PESA</strong>.
          </li>
          <li>
            Pick <strong>Pochi La Biashara</strong> and enter{" "}
            <strong>{SITE.pochi}</strong>.
          </li>
          <li>Type any amount and your PIN. Asante!</li>
        </ol>
      </div>

      <ThanksForm />
    </section>
  );
}

/* ------------------------ 04A · photos of the week ------------------------ */
export function PhotosSection({ photos }: { photos: FeaturedPhoto[] }) {
  return (
    <section id="photos">
      <div className="kicker">
        <span>04A</span>Photos of the week
      </div>
      <h2>From the mtaa, by you</h2>
      <p>
        Finished the jigsaw? Send us a photo. The best ones play right here, all
        week.
      </p>
      <PhotoSlideshow photos={photos} />
      {photos.length > 0 && (
        <p style={{ marginTop: 18 }}>
          <a className="btn alt" href="/puzzle">
            Add yours — play the puzzle
          </a>
        </p>
      )}
    </section>
  );
}
