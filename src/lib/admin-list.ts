import type { AdminHousehold } from "@/lib/admin-data";

const adminSorts = ["updated-desc", "updated-asc", "name-asc", "name-desc", "guests-asc", "guests-desc"] as const;

export type AdminSort = (typeof adminSorts)[number];
const defaultAdminSort: AdminSort = "updated-desc";
const householdNames = new Intl.Collator("en-CA", { sensitivity: "base", numeric: true });

export function readAdminSort(sort: string | undefined): AdminSort {
  return adminSorts.find((value) => value === sort) ?? defaultAdminSort;
}

export function sortAdminHouseholds(households: AdminHousehold[], sort: AdminSort) {
  const [field, direction] = sort.split("-");
  const multiplier = direction === "asc" ? 1 : -1;

  return households.toSorted((left, right) => {
    const byName = householdNames.compare(left.householdName, right.householdName);
    const byDate = Date.parse(left.updatedAt) - Date.parse(right.updatedAt);

    switch (field) {
      case "name":
        return multiplier * byName || -byDate;
      case "guests":
        return multiplier * (left.members.length - right.members.length) || byName || -byDate;
      default:
        return multiplier * byDate || byName;
    }
  });
}

export function adminListHref(query?: string, notice?: string) {
  const params = new URLSearchParams(query);
  if (notice) params.set("notice", notice);
  const search = params.toString();
  return search ? `/admin?${search}` : "/admin";
}

export function adminHouseholdHref(householdId: string, list?: string, notice?: string) {
  const params = new URLSearchParams();
  if (list) params.set("list", list);
  if (notice) params.set("notice", notice);
  const search = params.toString();
  const path = `/admin/households/${householdId}`;
  return search ? `${path}?${search}` : path;
}

export function readAdminListQuery(value: unknown) {
  return typeof value === "string" ? value : undefined;
}
