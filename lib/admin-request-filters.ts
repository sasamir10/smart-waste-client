export type AdminRequestFilters = {
  q: string;
  requestStatus: string;
  paymentStatus: string;
  areaId: string;
  operatorId: string;
  from: string;
  to: string;
  order: string;
};

const requestStatuses = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];
const paymentStatuses = ["UNPAID", "PENDING", "PAID", "FAILED"];

export function parseAdminRequestFilters(
  params: Record<string, string | string[] | undefined>,
) {
  const one = (key: string) =>
    typeof params[key] === "string" ? params[key] : "";
  const date = (key: string) => {
    const value = one(key);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value)))
      return "";
    return new Date(value).toISOString().slice(0, 10) === value ? value : "";
  };
  const id = (key: string) => (/^[a-f\d]{24}$/i.test(one(key)) ? one(key) : "");
  const rawPage = Number(one("page"));
  const filters: AdminRequestFilters = {
    q: one("q").trim().slice(0, 200),
    requestStatus: requestStatuses.includes(one("requestStatus"))
      ? one("requestStatus")
      : "",
    paymentStatus: paymentStatuses.includes(one("paymentStatus"))
      ? one("paymentStatus")
      : "",
    areaId: id("areaId"),
    operatorId: id("operatorId"),
    from: date("from"),
    to: date("to"),
    order: one("order") === "asc" ? "asc" : "desc",
  };
  return {
    filters,
    page:
      Number.isSafeInteger(rawPage) && rawPage > 0 && rawPage <= 1000000
        ? rawPage
        : 1,
  };
}

export function adminRequestFilterQuery(
  filters: AdminRequestFilters,
  page: number,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters))
    if (value && !(key === "order" && value === "desc")) params.set(key, value);
  if (page > 1) params.set("page", String(page));
  return params.toString();
}
