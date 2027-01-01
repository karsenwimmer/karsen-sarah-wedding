import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminDeleteHousehold } from "@/components/AdminDeleteHousehold";
import { AdminHouseholdForm } from "@/components/AdminHouseholdForm";
import { hasAdminSession } from "@/lib/admin-auth";
import { getAdminHousehold } from "@/lib/admin-data";
import { adminListHref, readAdminListQuery } from "@/lib/admin-list";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit household - Wedding admin",
  robots: {
    index: false,
    follow: false
  }
};

type EditAdminHouseholdPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditAdminHouseholdPage({
  params,
  searchParams
}: EditAdminHouseholdPageProps) {
  if (!(await hasAdminSession())) {
    redirect("/admin");
  }

  const { id } = await params;
  const household = await getAdminHousehold(id);

  if (!household) {
    notFound();
  }

  const query = await searchParams;
  const notice = query?.notice;
  const listQuery = readAdminListQuery(query?.list);

  return (
    <main className="admin-shell">
      <header className="admin-editor-hero">
        <Link className="admin-back-link" href={adminListHref(listQuery)}>
          ← Invitation list
        </Link>
        <p className="admin-kicker">Wedding admin</p>
        <h1>{household.householdName}</h1>
        <p>Edit the people, contact details and invitation access for this household.</p>
      </header>

      {notice === "created" || notice === "updated" ? (
        <div className="admin-form-message admin-form-message--success" role="status">
          {notice === "created" ? "Household added successfully." : "Household changes saved."}
        </div>
      ) : null}

      <AdminHouseholdForm household={household} listQuery={listQuery} />
      <AdminDeleteHousehold householdId={household.id} householdName={household.householdName} listQuery={listQuery} />
    </main>
  );
}
