"use client";
import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";
import { toCsv } from "@/lib/csv";
import { supabase } from "@/lib/supabase";

type Reply = { attending: boolean; total: number; contact: string; message: string | null; created_at: string };
type Guest = { id: string; name: string; seats: number; code: string | null; note: string | null; rsvp: Reply | null };
type Draft = { id?: string; name: string; seats: number; code: string; note: string };

const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
const blank = (): Draft => ({ name: "", seats: 2, code: newCode(), note: "" });
const friendly = (m: string) => (m.includes("duplicate key") ? "A guest with that name already exists." : m);
const statusOf = (g: Guest) => (!g.rsvp ? "pending" : g.rsvp.attending ? "attending" : "declined");

export default function Dashboard() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!supabase) return <Shell><p>Supabase is not configured. Add the two keys to <code>.env.local</code> and restart (see README).</p></Shell>;
  if (session === undefined) return <Shell><p>Loading…</p></Shell>;
  return session ? <Panel email={session.user.email ?? ""} /> : <Login />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-6xl px-4 py-8"><h1 className="font-script gold-text mb-6 text-5xl leading-normal">Guest List</h1>{children}</main>;
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Shell>
      <form className="card mx-auto max-w-sm space-y-4 p-6" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setError("");
        const { error } = await supabase!.auth.signInWithPassword({ email, password });
        setBusy(false);
        if (error) setError("Wrong email or password.");
      }}>
        <label className="block">Email<input className="field mt-1" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="block">Password<input className="field mt-1" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn-gold w-full" disabled={busy}>SIGN IN</button>
        {error && <p role="alert" className="text-red-200">{error}</p>}
      </form>
    </Shell>
  );
}

function Panel({ email }: { email: string }) {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [deadline, setDeadline] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [draft, setDraft] = useState<Draft>(blank);
  const [bulk, setBulk] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const rows: Guest[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase!.from("guests").select("*, rsvps(attending,total,contact,message,created_at)").order("name").range(from, from + 999);
      if (error) return setMsg(error.message);
      rows.push(...data.map((g) => ({ ...g, rsvp: (Array.isArray(g.rsvps) ? g.rsvps[0] : g.rsvps) ?? null })));
      if (data.length < 1000) break;
    }
    setGuests(rows);
    const d = await supabase!.rpc("get_rsvp_deadline");
    // shown and edited in Philippine time
    if (d.data) setDeadline(new Date(new Date(d.data).getTime() + 8 * 36e5).toISOString().slice(0, 16));
  }, []);

  useEffect(() => {
    supabase!.rpc("is_admin").then(({ data }) => { setAllowed(!!data); if (data) load(); });
  }, [load]);

  const signOut = () => supabase!.auth.signOut();
  if (allowed === null) return <Shell><p>Checking access…</p></Shell>;
  if (!allowed) return <Shell><p role="alert">{email} is not an administrator.</p><button className="btn-line mt-4" onClick={signOut}>SIGN OUT</button></Shell>;

  async function run(job: PromiseLike<{ error: { message: string } | null }>, ok: string) {
    const { error } = await job;
    setMsg(error ? friendly(error.message) : ok);
    await load();
    return !error;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const row = { name: draft.name.trim(), seats: draft.seats, code: draft.code.trim().toUpperCase() || null, note: draft.note.trim() || null };
    const job = draft.id ? supabase!.from("guests").update(row).eq("id", draft.id) : supabase!.from("guests").insert(row);
    if (await run(job, `Saved ${row.name}.`)) setDraft(blank());
  }

  async function addMany() {
    const rows = bulk.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
      const m = l.match(/^(.*?)[,\t]\s*(\d+)$/);
      return { name: (m ? m[1] : l).trim(), seats: m ? Number(m[2]) : 1, code: newCode() };
    });
    if (rows.length && (await run(supabase!.from("guests").insert(rows), `Added ${rows.length} guests.`))) setBulk("");
  }

  const sum = (list: Guest[], f: (g: Guest) => number) => list.reduce((n, g) => n + f(g), 0);
  const attending = guests.filter((g) => statusOf(g) === "attending");
  const stats = [
    ["Invitations", guests.length],
    ["Reserved seats", sum(guests, (g) => g.seats)],
    ["Confirmed attendees", sum(attending, (g) => g.rsvp!.total)],
    ["Accepted", attending.length],
    ["Declined", guests.filter((g) => statusOf(g) === "declined").length],
    ["Awaiting reply", guests.filter((g) => statusOf(g) === "pending").length],
  ];
  const shown = guests.filter((g) => (filter === "all" || statusOf(g) === filter) && g.name.toLowerCase().includes(search.trim().toLowerCase()));

  function exportCsv() {
    const rows = [["Guest name", "Reserved seats", "Invitation code", "Status", "Total attending", "Contact", "Message", "Replied at", "Private note"],
      ...guests.map((g) => [g.name, g.seats, g.code ?? "", statusOf(g), g.rsvp?.total ?? "", g.rsvp?.contact ?? "", g.rsvp?.message ?? "",
        g.rsvp ? new Date(g.rsvp.created_at).toLocaleString("en-PH", { timeZone: "Asia/Manila" }) : "", g.note ?? ""])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + toCsv(rows)], { type: "text/csv;charset=utf-8" }));
    a.download = "wedding-rsvps.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function copyLink(g: Guest) {
    const q = new URLSearchParams({ name: g.name, ...(g.code ? { code: g.code } : {}) });
    const link = `${location.origin}/?${q}#rsvp`;
    try { await navigator.clipboard.writeText(link); setMsg(`Invitation link for ${g.name} copied.`); }
    catch { prompt("Copy this link:", link); }
  }

  return (
    <Shell>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <span>Signed in as {email}</span>
        <div className="flex gap-2">
          <button className="btn-line" onClick={load}>REFRESH</button>
          <button className="btn-line" onClick={exportCsv}>EXPORT CSV (EXCEL)</button>
          <button className="btn-line" onClick={signOut}>SIGN OUT</button>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-6">
        {stats.map(([k, v]) => (
          <div key={k} className="card p-4 text-center"><dt className="text-base">{k}</dt><dd className="font-caps gold-text text-3xl" data-testid={`stat-${k}`}>{v}</dd></div>
        ))}
      </dl>

      {msg && <p role="status" className="card my-4 p-3">{msg}</p>}

      <form onSubmit={save} className="card my-5 grid gap-3 p-4 md:grid-cols-[2fr_90px_130px_2fr_auto] md:items-end">
        <label>Name on invitation<input className="field" required minLength={2} maxLength={120} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
        <label>Seats<input className="field" type="number" required min={1} max={20} value={draft.seats} onChange={(e) => setDraft({ ...draft, seats: Number(e.target.value) })} /></label>
        <label>Code<input className="field uppercase" pattern="[A-Za-z0-9]{4,12}" title="4-12 letters or numbers, or leave blank" value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value })} /></label>
        <label>Private note<input className="field" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></label>
        <div className="flex gap-2">
          <button className="btn-gold">{draft.id ? "SAVE" : "ADD GUEST"}</button>
          {draft.id && <button type="button" className="btn-line" onClick={() => setDraft(blank())}>CANCEL</button>}
        </div>
      </form>

      <details className="card mb-5 p-4">
        <summary className="cursor-pointer">Add many guests at once, or change the RSVP deadline</summary>
        <label className="mt-3 block">One per line: Name, seats<textarea className="field" rows={5} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={"Juan Dela Cruz, 2\nMaria Santos, 1"} /></label>
        <button className="btn-line mt-2" onClick={addMany}>ADD ALL</button>
        <label className="mt-5 block">RSVP deadline (Philippine time)<input className="field max-w-xs" type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></label>
        <button className="btn-line mt-2" onClick={() => deadline && run(supabase!.from("settings").update({ rsvp_deadline: `${deadline}:00+08:00` }).eq("id", true), "Deadline saved.")}>SAVE DEADLINE</button>
      </details>

      <div className="mb-3 flex flex-wrap gap-2">
        <input className="field max-w-xs" type="search" aria-label="Search guests by name" placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
        {["all", "attending", "declined", "pending"].map((f) => (
          <button key={f} aria-pressed={filter === f} className={filter === f ? "btn-gold" : "btn-line"} onClick={() => setFilter(f)}>{f.toUpperCase()}</button>
        ))}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-base">
          <thead className="font-caps text-xs text-gold-500"><tr>{["Guest", "Seats", "Code", "Reply", "Contact", "Message", "Actions"].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>
            {shown.map((g) => (
              <tr key={g.id} className="border-t border-gold-500/20 align-top">
                <td className="p-3">{g.name}{g.note && <div className="text-sm text-gold-500">{g.note}</div>}</td>
                <td className="p-3">{g.seats}</td>
                <td className="p-3">{g.code ?? "none"}</td>
                <td className="p-3">{statusOf(g)}{g.rsvp?.attending && ` (${g.rsvp.total})`}</td>
                <td className="p-3">{g.rsvp?.contact}</td>
                <td className="max-w-56 break-words p-3">{g.rsvp?.message}</td>
                <td className="whitespace-nowrap p-3">
                  <div className="flex gap-1">
                    <button className="btn-line" onClick={() => copyLink(g)}>LINK</button>
                    <button className="btn-line" onClick={() => { setDraft({ id: g.id, name: g.name, seats: g.seats, code: g.code ?? "", note: g.note ?? "" }); scrollTo({ top: 0, behavior: "smooth" }); }}>EDIT</button>
                    {g.rsvp && <button className="btn-line" onClick={() => confirm(`Erase ${g.name}'s reply so they can answer again?`) && run(supabase!.from("rsvps").delete().eq("guest_id", g.id), "Reply erased.")}>RESET</button>}
                    <button className="btn-line" onClick={() => confirm(`Delete ${g.name} and their reply?`) && run(supabase!.from("guests").delete().eq("id", g.id), "Guest deleted.")}>DELETE</button>
                  </div>
                </td>
              </tr>
            ))}
            {!shown.length && <tr><td className="p-5" colSpan={7}>No guests to show.</td></tr>}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
