import type { Metadata } from "next";
import Dashboard from "@/components/admin/Dashboard";

export const metadata: Metadata = { title: "Wedding admin", robots: { index: false, follow: false } };
export default function AdminPage() {
  return <Dashboard />;
}
