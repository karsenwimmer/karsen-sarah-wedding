import type { Metadata } from "next";
import Link from "next/link";
import { loginAdmin, logoutAdmin } from "@/app/admin/actions";
import { AdminInvitationSheet } from "@/components/AdminInvitationSheet";
import { hasAdminSession, isAdminConfigured } from "@/lib/admin-auth";
import {
  invitationPackageLabels,
  invitationPackages,
  invitationStatusLabels,
  invitationStatuses,
  invitationSourceLabels,
  type InvitationPackage,
  type InvitationStatus
} from "@/lib/admin-household-schema";
import {
  filterAdminHouseholds,
  getAdminHouseholds,
  type AdminHousehold
} from "@/lib/admin-data";
import { adminHouseholdHref, adminListHref, readAdminSort, sortAdminHouseholds } from "@/lib/admin-list";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin - Karsen & Sarah",
  robots: {
    index: false,
    follow: false
  }
};

type AdminPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Toronto"
  }).format(new Date(value));
}

function SetupPanel() {
  return (
    <main className="admin-shell admin-shell--centered">
      <section className="admin-card admin-card--login">
        <p className="admin-kicker">Admin</p>
        <h1>Dashboard password needed</h1>
        <p>
          Add `ADMIN_DASHBOARD_PASSWORD` in Vercel, then redeploy. The dashboard is built and
          waiting behind that password.
        </p>
      </section>
    </main>
  );
}

function LoginPanel({ hasError }: { hasError: boolean }) {
  return (
    <main className="admin-shell admin-shell--centered">
      <section className="admin-card admin-card--login">
        <p className="admin-kicker">Karsen & Sarah</p>
        <h1>Admin dashboard</h1>
        <p>Enter the private dashboard password to manage the wedding invitation list.</p>
        <form className="admin-login-form" action={loginAdmin}>
          <label>
            <span>Password</span>
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          {hasError ? <p className="admin-error">That password did not work.</p> : null}
          <button className="button button--primary" type="submit">
            Open dashboard
          </button>
        </form>
      </section>
    </main>
  );
}

function HouseholdCard({ household, listQuery }: { household: AdminHousehold; listQuery: string }) {
  return (
    <article className="admin-household">
      <div className="admin-household__header">
        <div>
          <p className="admin-kicker">Updated {formatDate(household.updatedAt)}</p>
          <h2>{household.householdName}</h2>
          <p className="admin-household__primary">Primary contact: {household.primaryName}</p>
        </div>
        <div className="admin-household__actions">
          <span className={`admin-status admin-status--${household.invitationStatus}`}>
            {invitationStatusLabels[household.invitationStatus]}
          </span>
          <Link className="button button--secondary" href={adminHouseholdHref(household.id, listQuery)}>
            Edit household
          </Link>
        </div>
      </div>

      <div className="admin-household__invitation">
        <strong>{invitationPackageLabels[household.invitationPackage]}</strong>
        <span>{invitationSourceLabels[household.invitationSource]}</span>
      </div>

      <div className="admin-household__grid">
        <section>
          <h3>Contact</h3>
          <p>
            {household.primaryEmail ? (
              <a href={`mailto:${household.primaryEmail}`}>{household.primaryEmail}</a>
            ) : (
              "No email provided"
            )}
          </p>
          <p>{household.primaryPhone ?? "No phone provided"}</p>
        </section>
        <section>
          <h3>Mailing address</h3>
          {household.address.length ? (
            household.address.map((line) => <p key={line}>{line}</p>)
          ) : (
            <p>No address provided</p>
          )}
        </section>
        <section>
          <h3>Invited people ({household.members.length})</h3>
          {household.members.map((member, index) => (
            <p key={`${member.firstName}-${member.lastName}-${index}`}>
              {member.firstName} {member.lastName}
            </p>
          ))}
        </section>
        <section>
          <h3>Private notes</h3>
          <p>{household.internalNotes ?? "No private notes"}</p>
        </section>
      </div>

      {household.missingInformation.length ? (
        <p className="admin-household__warning">
          Missing: {household.missingInformation.join(", ")}.
        </p>
      ) : (
        <p className="admin-household__complete">Contact and mailing details look complete.</p>
      )}
    </article>
  );
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = await searchParams;

  if (!isAdminConfigured()) {
    return <SetupPanel />;
  }

  if (!(await hasAdminSession())) {
    return <LoginPanel hasError={params?.error === "1"} />;
  }

  const allHouseholds = await getAdminHouseholds();
  const official = allHouseholds.filter((household) => household.guestListSection);
  const other = allHouseholds.filter((household) => !household.guestListSection);
  const defaultRoster = official.length || !other.length ? "official" : "submissions";
  const roster = params?.roster === "official" || params?.roster === "submissions"
    ? params.roster
    : defaultRoster;
  const visibleRoster = roster === "official" ? official : other;
  const selectedPackage = invitationPackages.includes(params?.package as InvitationPackage)
    ? (params?.package as InvitationPackage)
    : "all";
  const selectedStatus = invitationStatuses.includes(params?.status as InvitationStatus)
    ? (params?.status as InvitationStatus)
    : "all";
  const query = typeof params?.q === "string" ? params.q : "";
  const view = params?.view === "cards" ? "cards" : "sheet";
  const sort = readAdminSort(typeof params?.sort === "string" ? params.sort : undefined);
  const households = sortAdminHouseholds(filterAdminHouseholds(visibleRoster, {
    query,
    invitationPackage: selectedPackage,
    invitationStatus: selectedStatus
  }), sort);

  const listParams = new URLSearchParams();
  if (query) listParams.set("q", query);
  if (selectedPackage !== "all") listParams.set("package", selectedPackage);
  if (selectedStatus !== "all") listParams.set("status", selectedStatus);
  const filters = listParams.toString();
  if (sort !== "updated-desc") listParams.set("sort", sort);
  if (roster !== defaultRoster) listParams.set("roster", roster);

  const sheetHref = adminListHref(listParams.toString());
  listParams.set("view", "cards");
  const cardsHref = adminListHref(listParams.toString());
  if (view === "sheet") listParams.delete("view");
  const listQuery = listParams.toString();
  const clearParams = new URLSearchParams(listQuery);
  for (const field of ["q", "package", "status"]) clearParams.delete(field);
  const rosterParams = new URLSearchParams(clearParams);
  rosterParams.set("roster", "official");
  const officialHref = adminListHref(rosterParams.toString());
  rosterParams.set("roster", "submissions");
  const submissionsHref = adminListHref(rosterParams.toString());

  return (
    <main className="admin-shell">
      <header className="admin-hero">
        <div>
          <p className="admin-kicker">Wedding admin</p>
          <h1>Invitation list</h1>
        </div>
        <div className="admin-hero__actions">
          <Link className="button button--primary" href={adminHouseholdHref("new", listQuery)}>
            Add invitation group
          </Link>
          <form action={logoutAdmin}>
            <button className="button button--secondary" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </header>

      {params?.notice === "deleted" ? (
        <div className="admin-form-message admin-dashboard-message" role="status">
          Household deleted successfully.
        </div>
      ) : null}

      <div className="admin-roster-switch">
        <nav aria-label="Guest records" className="admin-view-switch">
          <Link aria-current={roster === "official" ? "page" : undefined} href={officialHref}>
            Official guest list
          </Link>
          <Link aria-current={roster === "submissions" ? "page" : undefined} href={submissionsHref}>
            Original submissions
          </Link>
        </nav>
      </div>

      <section className="admin-stats" aria-label="Invitation list summary">
        <div>
          <span>{visibleRoster.length}</span>
          <p>Households</p>
        </div>
        <div>
          <span>{visibleRoster.reduce((total, household) => total + household.members.length, 0)}</span>
          <p>Invited people</p>
        </div>
        <div>
          <span>{visibleRoster.filter((household) => household.invitationStatus === "needs_review").length}</span>
          <p>Need review</p>
        </div>
        <div>
          <span>{visibleRoster.filter((household) => household.invitationStatus === "ready").length}</span>
          <p>Ready</p>
        </div>
      </section>

      <form action="/admin" className="admin-filters" key={filters} method="get">
        {roster !== defaultRoster ? <input name="roster" type="hidden" value={roster} /> : null}
        {view === "cards" ? <input name="view" type="hidden" value={view} /> : null}
        {sort !== "updated-desc" ? <input name="sort" type="hidden" value={sort} /> : null}
        <label className="admin-field admin-filter-search">
          <span>Search households</span>
          <input
            defaultValue={query}
            name="q"
            placeholder="Name, email, phone or address"
            type="search"
          />
        </label>
        <label className="admin-field">
          <span>Invitation</span>
          <select defaultValue={selectedPackage} name="package">
            <option value="all">All invitations</option>
            {invitationPackages.map((invitationPackage) => (
              <option key={invitationPackage} value={invitationPackage}>
                {invitationPackageLabels[invitationPackage]}
              </option>
            ))}
          </select>
        </label>
        <label className="admin-field">
          <span>Status</span>
          <select defaultValue={selectedStatus} name="status">
            <option value="all">All statuses</option>
            {invitationStatuses.map((status) => (
              <option key={status} value={status}>
                {invitationStatusLabels[status]}
              </option>
            ))}
          </select>
        </label>
        <button className="button button--primary" type="submit">
          Apply filters
        </button>
        {filters ? (
          <Link className="admin-clear-filters" href={adminListHref(clearParams.toString())}>
            Clear
          </Link>
        ) : null}
      </form>

      <div className="admin-list-toolbar">
        <div className="admin-results-count" aria-live="polite">
          Showing {households.length} of {visibleRoster.length} households
        </div>
        <nav aria-label="Invitation list view" className="admin-view-switch">
          <Link aria-current={view === "sheet" ? "page" : undefined} href={sheetHref} scroll={false}>
            Spreadsheet
          </Link>
          <Link aria-current={view === "cards" ? "page" : undefined} href={cardsHref} scroll={false}>
            Cards
          </Link>
        </nav>
      </div>

      <section className="admin-list" aria-label="Invitation households">
        {households.length > 0 ? view === "sheet" ? (
          <AdminInvitationSheet households={households} listQuery={listQuery} sort={sort} />
        ) : (
          households.map((household) => (
            <HouseholdCard household={household} key={household.id} listQuery={listQuery} />
          ))
        ) : (
          <div className="admin-card">
            <h2>{visibleRoster.length ? "No households match" : "No households yet"}</h2>
            <p>
              {visibleRoster.length
                ? "Clear or adjust the filters to see more invitation records."
                : "Add the first household to begin preparing the invitation list."}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
