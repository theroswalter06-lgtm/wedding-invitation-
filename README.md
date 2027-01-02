# Wedding invitation website

Next.js, Tailwind CSS, Framer Motion, Three.js (3D), Supabase. Guest site at `/`, couple's dashboard at `/admin`.

## 1. Run it on your computer
1. Install Node.js 20 or newer (nodejs.org).
2. Unzip, open a terminal in the folder, run `npm install`.
3. Copy `.env.example` to `.env.local` (filled in during step 2 below).
4. `npm run dev`, then open http://localhost:3000. The site works without Supabase; only RSVP and admin need it.

## 2. Set up the database (Supabase, free plan)
1. At supabase.com create a project (region: Southeast Asia / Singapore is closest to the Philippines).
2. SQL Editor > New query > paste all of `supabase/schema.sql` > Run.
3. Authentication > Sign In / Providers: turn **off** "Allow new users to sign up".
4. Authentication > Users > Add user: your email and a strong password (tick auto-confirm).
5. SQL Editor, using your email:
   `insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';`
6. Project Settings > API: copy the Project URL and the anon (publishable) key into `.env.local`.
   Never use the `service_role` / secret key in this website.
7. Restart `npm run dev`, open `/admin` and sign in.

## 3. Make it yours
| What | Where |
|---|---|
| Names, date, venues, schedule, parents, entourage, story, attire, gifts, FAQs, contacts | `lib/config.ts` |
| Photos | put JPGs in `public/images/...` and change the paths in `lib/config.ts` (they are compressed automatically) |
| Gift QR codes | replace the files in `public/images/qr/` (the current ones are samples that pay nothing) |
| Music | `public/audio/on-this-day.mp3` |
| Colours and fonts | top of `app/globals.css` |
| Guests, seats, codes, RSVP deadline | `/admin` dashboard |

Keep `+08:00` on the dates. Text in [brackets] is a placeholder.

### 3D and film mode
- **Watch as a film** (opening screen, or the film icon beside the music controls) plays the whole site by itself. Any scroll, swipe or key stops it. Chapter order and pauses: top of `components/Film.tsx`.
- Chapel opening: `components/three/chapel.ts` (`FLIGHT` = its length in seconds). Rings: `components/three/rings.ts`.
- Guests who ask their device for less motion, or whose device has no WebGL, get the simpler flat doors automatically.

## 4. Put it online (Vercel, free plan)
1. Push the folder to a private GitHub repository.
2. vercel.com > Add New > Project > import the repository.
3. Under Environment Variables add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Deploy. If you change these variables later, redeploy.

A free Supabase project is paused after a period without activity, so check it before sending invitations.

## 5. Sending invitations
Add each guest or family in `/admin` (or many at once: `Name, seats` per line). Press **LINK** to copy a
personal link and send it by Messenger or text. It pre-fills their name and code.

## How guest data is protected
- Visitors cannot read any table. They can only call two database functions: look up one exact name, and reply once.
- A guest with a code needs it. Without a code, anyone who knows the exact name can reply for them, so keep codes.
- 15 failed look-ups from one connection within 10 minutes are blocked for a while.
- Seat limits, deadline and one-reply-per-invitation are enforced by the database, not just the page.
- Only accounts listed in `admins` can see the dashboard data.
- The entourage, venues and gift account numbers are visible to anyone who has the website address.
