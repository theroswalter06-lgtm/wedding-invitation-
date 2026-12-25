/**
 * EVERYTHING GUESTS SEE IS EDITED HERE.
 * Replace the [bracketed] placeholders. Put your photos in /public/images and point to them below.
 */
export const wedding = {
  groom: "Gabriel",   // [Groom's name] sample
  bride: "Isabella",  // [Bride's name] sample

  /** Ceremony start. Keep the +08:00 (Philippine time) so the countdown is right everywhere. */
  dateISO: "2027-06-12T15:00:00+08:00",
  ceremonyTime: "3:00 in the afternoon",
  city: "[City, Province]",

  heroPhoto: "/images/hero.svg",
  verse: {
    text: "So they are no longer two, but one flesh. Therefore what God has joined together, let no one separate.",
    source: "Matthew 19:6",
  },
  invitationMessage:
    "request the honour of your presence as we exchange our vows and begin our life together",

  parents: {
    groom: ["Mr. [Groom's Father]", "Mrs. [Groom's Mother]"],
    bride: ["Mr. [Bride's Father]", "Mrs. [Bride's Mother]"],
  },

  venues: [
    { label: "The Ceremony", name: "[Ceremony Venue]", address: "[Street, Barangay, City, Province]", time: "3:00 PM", photo: "/images/ceremony.svg" },
    { label: "The Reception", name: "[Reception Venue]", address: "[Street, Barangay, City, Province]", time: "5:30 PM", photo: "/images/reception.svg" },
  ],

  schedule: [
    { time: "2:30 PM", title: "Guest arrival" },
    { time: "3:00 PM", title: "Wedding ceremony" },
    { time: "4:30 PM", title: "Photographs" },
    { time: "5:30 PM", title: "Reception and dinner" },
    { time: "7:00 PM", title: "Toasts, first dance and celebration" },
  ],

  story: [
    { year: "2018", title: "The First Hello", photo: "/images/story/1.svg", text: "[How you met. Where you were, who spoke first, and what you remember most.]" },
    { year: "2020", title: "Becoming Us", photo: "/images/story/2.svg", text: "[When friendship turned into something more.]" },
    { year: "2023", title: "Growing Together", photo: "/images/story/3.svg", text: "[Trips, challenges and the little things that made you a team.]" },
    { year: "2026", title: "The Proposal", photo: "/images/story/4.svg", text: "[The question, the ring and the yes.]" },
  ],

  entourage: [
    { tab: "Parents & Sponsors", groups: [
      { role: "Groom's Parents", names: ["Mr. [Groom's Father]", "Mrs. [Groom's Mother]"] },
      { role: "Bride's Parents", names: ["Mr. [Bride's Father]", "Mrs. [Bride's Mother]"] },
      { role: "Principal Sponsors", names: ["Mr. [Sponsor] & Mrs. [Sponsor]", "Mr. [Sponsor] & Mrs. [Sponsor]", "Mr. [Sponsor] & Mrs. [Sponsor]"] },
    ] },
    { tab: "Wedding Party", groups: [
      { role: "Best Man", names: ["[Name]"] },
      { role: "Maid of Honor", names: ["[Name]"] },
      { role: "Groomsmen", names: ["[Name]", "[Name]", "[Name]"] },
      { role: "Bridesmaids", names: ["[Name]", "[Name]", "[Name]"] },
    ] },
    { tab: "Secondary & Little Ones", groups: [
      { role: "Candle Sponsors", names: ["[Name] & [Name]"] },
      { role: "Veil Sponsors", names: ["[Name] & [Name]"] },
      { role: "Cord Sponsors", names: ["[Name] & [Name]"] },
      { role: "Ring Bearer", names: ["[Name]"] },
      { role: "Coin Bearer", names: ["[Name]"] },
      { role: "Bible Bearer", names: ["[Name]"] },
      { role: "Flower Girls", names: ["[Name]", "[Name]"] },
    ] },
  ],

  gallery: [1, 2, 3, 4, 5, 6].map((n) => ({ src: `/images/gallery/${n}.svg`, alt: `Our photo ${n}` })),

  attire: {
    note: "Kindly come in formal attire in our wedding colours. Please reserve white and ivory for the bride.",
    palette: [
      { name: "Wine", hex: "#6d1229" },
      { name: "Plum", hex: "#5b2a4a" },
      { name: "Champagne", hex: "#d9c29a" },
      { name: "Deep Taupe", hex: "#6b574c" },
      { name: "Black", hex: "#141012" },
    ],
    ladies: "Long gown or formal midi dress in wine, plum or champagne.",
    gentlemen: "Barong Tagalog or dark suit, black slacks and leather shoes.",
  },

  gift: {
    message:
      "Your presence is the greatest gift of all. Should you wish to bless us further, a monetary gift would help us begin our life together.",
    accounts: [
      { bank: "GCash", accountName: "[Account Name]", number: "[09XX XXX XXXX]", qr: "/images/qr/gcash.png" },
      { bank: "Maya", accountName: "[Account Name]", number: "[09XX XXX XXXX]", qr: "/images/qr/maya.png" },
      { bank: "[Your Bank]", accountName: "[Account Name]", number: "[XXXX XXXX XXXX]", qr: "/images/qr/bank.png" },
    ],
  },

  faqs: [
    { q: "When should I RSVP?", a: "Please reply on or before the date shown in the RSVP section so we can finalise seating and catering." },
    { q: "Can I bring a plus one?", a: "Seats are reserved by name. The number of seats for your invitation appears when you find it in the RSVP section." },
    { q: "Are children welcome?", a: "[Your answer about children.]" },
    { q: "What time should I arrive?", a: "Please arrive at least 30 minutes before the ceremony begins." },
    { q: "Is there parking?", a: "[Parking details.]" },
  ],

  /** Shown to guests. The deadline that is ENFORCED is set in the admin dashboard and overrides this text. */
  rsvpDeadlineISO: "2027-05-12T23:59:59+08:00",
  contact: [
    { name: "[Coordinator Name]", phone: "[09XX XXX XXXX]" },
  ],
  music: { src: "/audio/on-this-day.mp3", title: "On This Day", artist: "David Pomeranz" },
};

export const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions = { month: "long", day: "numeric", year: "numeric" }) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", ...opts }).format(new Date(iso));
