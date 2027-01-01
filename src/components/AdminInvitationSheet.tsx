import Link from "next/link";
import type { AdminHousehold } from "@/lib/admin-data";
import {
  guestListSectionLabels,
  invitationPackageLabels,
  invitationSourceLabels,
  invitationStatusLabels,
  saveTheDateStatusLabels
} from "@/lib/admin-household-schema";
import { adminHouseholdHref, adminListHref, type AdminSort } from "@/lib/admin-list";

const updatedDate = new Intl.DateTimeFormat("en-CA", {
  dateStyle: "medium",
  timeZone: "America/Toronto"
});

const columns = [
  { label: "Invitation group", field: "name", initial: "asc" },
  { label: "Guest name(s)" },
  { label: "Guests", field: "guests", initial: "desc" },
  { label: "Mailing address" },
  { label: "Save the Date" },
  { label: "Invitation" },
  { label: "Status" },
  { label: "Updated", field: "updated", initial: "desc" }
] as const;

type SortableColumn = Extract<(typeof columns)[number], { field: string }>;

function SheetSortHeading({ column, listQuery, sort }: {
  column: SortableColumn;
  listQuery: string;
  sort: AdminSort;
}) {
  const ascending = sort === `${column.field}-asc`;
  const descending = sort === `${column.field}-desc`;
  const nextDirection = ascending ? "desc" : descending ? "asc" : column.initial;
  const params = new URLSearchParams(listQuery);
  params.set("sort", `${column.field}-${nextDirection}`);

  return (
    <th scope="col" aria-sort={ascending ? "ascending" : descending ? "descending" : undefined}>
      <Link href={adminListHref(params.toString())} prefetch={false} scroll={false}>
        {column.label}
        <span aria-hidden="true" className={ascending || descending ? "admin-sheet__sort--active" : undefined}>
          {ascending ? "↑" : descending ? "↓" : "↕"}
        </span>
      </Link>
    </th>
  );
}

export function AdminInvitationSheet({ households, listQuery, sort }: {
  households: AdminHousehold[];
  listQuery: string;
  sort: AdminSort;
}) {
  return (
    <div className="admin-sheet" role="region" aria-label="Invitation spreadsheet" tabIndex={0}>
      <table>
        <caption className="sr-only">Invitation groups</caption>
        <colgroup>
          <col className="admin-sheet__group-col" />
          <col className="admin-sheet__names-col" />
          <col className="admin-sheet__count-col" />
          <col className="admin-sheet__address-col" />
          <col className="admin-sheet__source-col" />
          <col className="admin-sheet__package-col" />
          <col className="admin-sheet__status-col" />
          <col className="admin-sheet__updated-col" />
        </colgroup>
        <thead>
          <tr>
            {columns.map((column) => "field" in column ? (
              <SheetSortHeading key={column.label} column={column} listQuery={listQuery} sort={sort} />
            ) : <th key={column.label} scope="col">{column.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {households.map((household) => (
            <tr key={household.id}>
              <th scope="row">
                <Link
                  aria-label={`Edit household ${household.householdName}`}
                  href={adminHouseholdHref(household.id, listQuery)}
                  prefetch={false}
                >
                  {household.householdName}
                </Link>
                {household.guestListSection ? (
                  <small className="admin-sheet__section">{guestListSectionLabels[household.guestListSection]}</small>
                ) : null}
              </th>
              <td>
                {household.members.length ? household.members.map((member, index) => (
                  <div key={index}>{member.firstName} {member.lastName}</div>
                )) : <span className="admin-sheet__missing">No guests added</span>}
              </td>
              <td className="admin-sheet__count">{household.members.length}</td>
              <td>
                {household.address.length ? household.address.map((line, index) => (
                  <div key={index}>{line}</div>
                )) : <span className="admin-sheet__missing">No address</span>}
              </td>
              <td>
                {household.guestListSection
                  ? (household.saveTheDateStatus ? saveTheDateStatusLabels[household.saveTheDateStatus] : "Not reviewed")
                  : invitationSourceLabels[household.invitationSource]}
              </td>
              <td>{invitationPackageLabels[household.invitationPackage]}</td>
              <td>
                <span className={`admin-sheet__status admin-sheet__status--${household.invitationStatus}`}>
                  {invitationStatusLabels[household.invitationStatus]}
                </span>
              </td>
              <td><time dateTime={household.updatedAt}>{updatedDate.format(new Date(household.updatedAt))}</time></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
