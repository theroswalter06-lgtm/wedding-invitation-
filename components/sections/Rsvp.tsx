"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { wedding, fmtDate } from "@/lib/config";
import { supabase } from "@/lib/supabase";
import { Section } from "../ui";

type Invite = { status: string; name?: string; seats?: number; attending?: boolean | null; total?: number | null };

const messages: Record<string, string> = {
  not_found: "We couldn't find an invitation with those details. Please type your name exactly as written on your invitation, and check your code if you have one.",
  code_required: "This invitation is protected. Please enter the code printed on your invitation or use the personal link we sent you.",
  rate_limited: "Too many attempts. Please wait ten minutes and try again.",
  closed: "The RSVP period has closed. Please contact us directly.",
  duplicate: "A reply for this invitation has already been received. To change it, please contact us.",
  invalid_total: "The number attending must be at least 1 and no more than your reserved seats.",
  invalid_contact: "Please enter a valid contact number.",
  invalid_message: "Your message is too long.",
  error: "Something went wrong and your reply was not saved. Please check your connection and try again.",
};

export default function Rsvp() {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [invite, setInvite] = useState<Invite | null>(null);
  const [attending, setAttending] = useState<boolean | null>(null);
  const [total, setTotal] = useState(1);
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [deadline, setDeadline] = useState(wedding.rsvpDeadlineISO);

  useEffect(() => {
    // personal links look like /?name=Juan%20Dela%20Cruz&code=AB12CD
    const q = new URLSearchParams(location.search);
    setName(q.get("name") ?? ""); setCode(q.get("code") ?? "");
    supabase?.rpc("get_rsvp_deadline").then(({ data }) => { if (data) setDeadline(data); });
  }, []);

  async function find(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (name.trim().length < 2) return setError("Please enter your full name.");
    if (!supabase) return setError("RSVP is not connected yet. (Site owner: add the Supabase keys, see README.)");
    setBusy(true);
    const { data, error: err } = await supabase.rpc("find_invitation", { p_name: name, p_code: code });
    setBusy(false);
    if (err) return setError(messages.error);
    const r = data as Invite;
    if (r.status !== "ok") return setError(messages[r.status] ?? messages.error);
    setInvite(r); setTotal(r.seats!); setAttending(null); setDone(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (attending === null) return setError("Please choose whether you will attend.");
    if (attending && (!Number.isInteger(total) || total < 1 || total > invite!.seats!)) return setError(`Total attending must be between 1 and ${invite!.seats}.`);
    if (!/^\+?[0-9 ()-]{7,20}$/.test(contact.trim()) || contact.replace(/\D/g, "").length < 7) return setError(messages.invalid_contact);
    setBusy(true);
    const { data, error: err } = await supabase!.rpc("submit_rsvp", {
      p_name: name, p_code: code, p_attending: attending, p_total: attending ? total : 0, p_contact: contact, p_message: note,
    });
    setBusy(false);
    if (err) return setError(messages.error);
    if (data.status !== "ok") return setError(messages[data.status] ?? messages.error);
    setDone(true);
  }

  const label = "font-caps mb-1.5 block text-[.65rem] tracking-[.2em] text-gold-300";
  const reset = () => { setInvite(null); setError(""); setContact(""); setNote(""); setDone(false); };

  return (
    <Section id="rsvp" title="RSVP" kicker="KINDLY REPLY">
      <p className="-mt-4 mb-6">Please reply on or before <strong>{fmtDate(deadline)}</strong></p>
      <div className="card mx-auto max-w-md p-6 text-left">
        {done ? (
          <motion.div role="status" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-6 text-center">
            <p className="font-script gold-text text-4xl leading-normal">Thank you!</p>
            <p>Your RSVP has been received, {invite!.name}.</p>
            <p className="mt-2 text-gold-300">{attending ? `We've saved ${total} seat${total > 1 ? "s" : ""}. See you there!` : "We'll miss you, and we're grateful you told us."}</p>
            <button className="btn-line mt-5" onClick={() => { reset(); setName(""); setCode(""); }}>DONE</button>
          </motion.div>
        ) : !invite ? (
          <form onSubmit={find} noValidate className="space-y-4">
            <div>
              <label className={label} htmlFor="g-name">GUEST FULL NAME</label>
              <input id="g-name" className="field" value={name} maxLength={120} autoComplete="name" onChange={(e) => setName(e.target.value)} placeholder="As written on your invitation" />
            </div>
            <div>
              <label className={label} htmlFor="g-code">INVITATION CODE (IF YOU HAVE ONE)</label>
              <input id="g-code" className="field uppercase" value={code} maxLength={12} autoComplete="off" onChange={(e) => setCode(e.target.value)} />
            </div>
            <button className="btn-gold w-full" disabled={busy}>{busy ? "SEARCHING…" : "FIND MY INVITATION"}</button>
          </form>
        ) : (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-center">Dear <strong>{invite.name}</strong>, we have reserved</p>
            <p className="font-caps gold-text text-center text-4xl" data-testid="seats">{invite.seats}</p>
            <p className="mb-5 text-center">seat{invite.seats! > 1 ? "s" : ""} in your honour.</p>
            {invite.attending != null ? (
              <p role="status" className="text-center text-gold-300">
                You have already replied: <strong>{invite.attending ? `attending (${invite.total})` : "unable to attend"}</strong>. To change it, please contact us.
              </p>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-4">
                <fieldset>
                  <legend className={label}>ATTENDANCE CONFIRMATION</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {([[true, "Joyfully Accept"], [false, "Regretfully Decline"]] as const).map(([v, t]) => (
                      <label key={t} className={`cursor-pointer rounded-xl border p-3 text-center has-focus-visible:outline-2 ${attending === v ? "border-gold-200 bg-gold-300 font-semibold text-wine-900" : "border-gold-500/50"}`}>
                        <input type="radio" name="attend" className="sr-only" checked={attending === v} onChange={() => setAttending(v)} />{t}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={label} htmlFor="g-seats">RESERVED SEATS</label>
                    <input id="g-seats" className="field opacity-70" value={invite.seats} readOnly />
                  </div>
                  <div>
                    <label className={label} htmlFor="g-total">TOTAL ATTENDING</label>
                    <select id="g-total" className="field" disabled={attending === false} value={attending === false ? 0 : total} onChange={(e) => setTotal(Number(e.target.value))}>
                      {attending === false ? <option value={0}>0</option> : Array.from({ length: invite.seats! }, (_, k) => <option key={k} value={k + 1}>{k + 1}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className={label} htmlFor="g-contact">CONTACT NUMBER</label>
                  <input id="g-contact" className="field" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={contact} onChange={(e) => setContact(e.target.value)} placeholder="09XX XXX XXXX" />
                </div>
                <div>
                  <label className={label} htmlFor="g-msg">MESSAGE TO THE COUPLE (OPTIONAL)</label>
                  <textarea id="g-msg" className="field" rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Wishes or special requests" />
                </div>
                <button className="btn-gold w-full" disabled={busy}>{busy ? "SENDING…" : "SUBMIT RSVP"}</button>
              </form>
            )}
            <button className="mt-4 w-full cursor-pointer underline" onClick={reset}>Not you? Search again</button>
          </motion.div>
        )}
        {error && <p role="alert" className="mt-4 rounded-lg border border-red-300/50 bg-red-950/60 p-3 text-base text-red-100">{error}</p>}
      </div>
    </Section>
  );
}
