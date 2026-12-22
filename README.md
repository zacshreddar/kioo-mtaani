# Kioo Mtaani — Issue 01

> _Sura zetu. Mtaa wetu._
> Culture, stories and art from the streets of Nairobi, by **Leo Zypherix**.

A Next.js site made to run on **Vercel**, with a small Postgres database behind it.

---

## What's on the site

| Section | What it does |
| --- | --- |
| **01 Magazine** | Issue 01, readable in the browser (21 spreads) or as a PDF |
| **Albums of 2026** | The nine Kenyan records that defined the year |
| **02 The mixes** | **Maad Spannah** — six videos in six equal tiles, one screen |
| **03 Play** | Leads to the jigsaw and to the poll |
| **04 Support the page** | Your Pochi la Biashara number, plus a thank-you email for people who pay |
| **04A Photos of the week** | A slideshow of photos people send in after solving the jigsaw |
| **05 Contact** | Opens the visitor's email app |
| `/puzzle` | An interactive jigsaw, a new Nairobi picture every time |
| `/poll` | **The 2027 poll** — a map of Kenya, one vote per person, live results |
| `/admin` | **Only you.** Approve photos, tidy poll names, see who supported |

(`/video` now redirects to `/poll`.)

---

## Put it online (about 10 minutes)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Kioo Mtaani"
git branch -M main
git remote add origin https://github.com/<you>/kioo-mtaani.git
git push -u origin main
```

There is nothing to zip — git uploads the files itself. `.gitignore` keeps
`node_modules/` and your secrets out.

### 2. Import it on Vercel

[vercel.com/new](https://vercel.com/new) → sign in with GitHub → pick the repo →
**Deploy**. Vercel finds Next.js on its own. You get a link like
`kioo-mtaani.vercel.app` — that is the link for Instagram.

The first deploy works with nothing else set up: the magazine, mixes and puzzle all
run. Photos, the poll and thank-you emails switch on after steps 3 and 4.

### 3. Add a database (free)

In your Vercel project: **Storage → Create → Neon (Postgres)** → connect it to the
project. Vercel adds `DATABASE_URL` for you. **Redeploy** once.

The tables create themselves the first time they are needed — there is no
migration to run.

### 4. Add three settings

Vercel project → **Settings → Environment Variables**:

| Name | Value |
| --- | --- |
| `SMTP_USER` | `kioomtaani@gmail.com` |
| `SMTP_PASS` | a Gmail **App password** — see below |
| `ADMIN_KEY` | a long random password only you know |

Then **Redeploy** again. (The poll only needs the database; the email settings are
for the thank-you notes.)

**Getting a Gmail App password:** turn on 2-Step Verification for the Gmail
account, then in the Google Account search for **"App passwords"**, create one
called "Kioo Mtaani", and paste the 16 letters in as `SMTP_PASS`. It is not your
normal Gmail password, and you can delete it any time.

---

## The 2027 poll (`/poll`)

**How it works.** A visitor taps their **county** on a map of Kenya; the map zooms in
and shows that county's **constituencies**; they tap theirs. That one choice decides
which races they can vote in:

| Race | Decided in | So they vote for… |
| --- | --- | --- |
| President | all of Kenya | the same list for everyone |
| Governor | their county | a Governor of that county |
| Senator | their county | a Senator of that county |
| MP | their constituency | an MP of that constituency |

Each race can be left on "Not sure yet", but at least one must be chosen. There is a
review step, because **a vote can't be changed** — one person, one place, one vote.

**The side panel** shows live results: for President a matrix of every candidate
across *their constituency · their county · Kenya*, and for Governor, Senator and MP
the standings in their own area, each with a "Leading" tag (or "Too close to call").
The map itself can be coloured by **number of responses** or by **who leads for
President** in each area.

### Who is on the list — and who isn't

- **President:** the declared aspirants reported by several news outlets up to
  **December 2026**, listed A–Z by surname (not by popularity). Nobody is officially
  a candidate until the IEBC clears nominations (29 May – 11 June 2027). To change the
  list, edit `RAW_PRESIDENTIAL` in **`src/lib/poll.ts`**. Anyone missing can be
  *written in*, and joins the list once 2 people have written them.
- **Governor, Senator, MP:** there is no reliable list of who is running in 290
  constituencies and 47 counties yet, and I did not want to invent one. So these are
  **written in by voters**. Names are tidied ("john  KAMAU" and "John Kamau" count as
  one person), and a name appears publicly only after **2 different people** have
  written it — so a single troll's insult never shows. Voters see names already
  written in their area as buttons, so votes pool behind one spelling.

### Keeping it fair — and being honest about the limits

- **One place only:** each device gets a private cookie tied to exactly one response.
  A second vote — even from a different constituency — is refused. The county is
  worked out on the server from the constituency, so the two can never disagree.
- **It is an open web poll, so a determined person can still vote twice** (by
  clearing cookies or switching phones). A per-network daily cap (60) slows
  scripts down, and a hidden trap field catches bots. Real protection would need
  sign-in or phone verification — ask if you want that.
- **The page says it is informal.** It is *not* a scientific sample, not an IEBC poll,
  and shows who is supported by the people who chose to take part. If anyone quotes
  the numbers, they should quote that too.
- **Tidying names:** in `/admin → 2027 poll` you can *merge* a misspelling into the
  right name, or *remove* a name entirely (those voters become "not sure yet").

### Map data

The county and constituency outlines come from the open
[kenya-election-data](https://github.com/mikelmaron/kenya-election-data) file. I
checked it against the official counts (all 47 counties have the right number of
constituencies — 290 in total), fixed a few misspelt names and one constituency filed
under the wrong county, simplified the outlines so neighbours still line up, and
stored them in `src/data/`. The IEBC deferred the next boundary review until after the
2027 election, so these 290 constituencies stand.

---

## How the thank-you email works — and what it can't do

On the page, people see your number **0724 468 750**, pay it by M-Pesa, then type
their **email** and the **confirmation code** from their payment SMS. They are emailed
a thank-you with a random proverb from somewhere in the world. You get a copy of every
one.

**Two limits come from M-Pesa, not from this site:**

1. **Pochi la Biashara cannot tell a website that someone paid.** Safaricom's
   developer API only works with Paybill and Till numbers, not Pochi. So the site
   cannot *know* a payment happened — it trusts the code.
2. **M-Pesa never shares a payer's email.** So the payer types it in.

To stop abuse, each M-Pesa code works **once**, one address gets at most **2 notes a
day**, one visitor at most **5 an hour**, and a hidden trap field catches bots. In
`/admin → Supporters` you can check every code against your Pochi statement.

**If you want it fully automatic**, get a Paybill or Buy Goods Till (free from
Safaricom, needs business papers) — then payments can trigger the email on their own.

---

## Photos of the week

1. Someone finishes the jigsaw → an upload form appears.
2. Their photo is shrunk in their browser (and loses its GPS location) and goes into
   your database as **pending**. Nothing is public yet.
3. You get an email, open **`your-site.vercel.app/admin`**, type your `ADMIN_KEY`, and
   press **Feature** or **Reject**.
4. Featured photos appear in the homepage slideshow straight away.

---

## Changing things

- **The six DJ videos** — `MIXES` in `src/lib/site.ts`. Paste a YouTube ID (the part
  after `v=`).
- **The presidential list** — `RAW_PRESIDENTIAL` in `src/lib/poll.ts`.
- **Your number** — `SITE.pochi` in `src/lib/site.ts`.
- **Puzzle pictures** — `src/lib/puzzles.ts` and `public/puzzles/` (landscape JPEG,
  about 1600×1280).

---

## A note on Vercel's free plan

Vercel's free **Hobby** plan is for personal, non-commercial use. A page that only asks
for voluntary support sits comfortably inside that. If someone **pays you** to run the
poll or build the pages for them, that is commercial work and needs Vercel Pro
($20/month) — or Netlify's free plan, which allows commercial sites.

---

## Running it on your own computer

```bash
npm install
cp .env.example .env     # fill in DATABASE_URL at least
npm run dev
```

Set `MAIL_DRY_RUN=1` to see the thank-you emails printed in the terminal instead of
being sent.

---

## Layout

```
src/app/page.tsx            the homepage
src/app/poll/               the 2027 poll page
src/app/puzzle/             the jigsaw page
src/app/admin/              your private page
src/app/api/                poll, photo upload, thank-you email, admin
src/components/PollApp.tsx  the poll: map + ballot + results
src/components/KenyaMap.tsx the zooming map
src/lib/poll.ts             poll rules, race list, presidential list
src/lib/poll-server.ts      how the results are counted
src/data/                   county + constituency outlines and names
src/lib/site.ts             words and links
src/db/                     database tables
```
