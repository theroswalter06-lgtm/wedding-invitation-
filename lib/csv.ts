/** Quotes every cell and neutralises text that Excel would run as a formula (guests type the messages). */
export function toCsv(rows: (string | number)[][]) {
  return rows.map((r) => r.map((v) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  }).join(",")).join("\r\n");
}
