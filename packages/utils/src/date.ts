import { format, formatDistanceToNow, isPast, parseISO } from "date-fns";

function toDate(date: Date | string): Date {
  if (typeof date === "string") {
    return parseISO(date);
  }
  return date;
}

export function formatDate(date: Date | string, formatStr = "dd MMM yyyy"): string {
  return format(toDate(date), formatStr);
}

export function formatDateTime(date: Date | string): string {
  return format(toDate(date), "dd MMM yyyy, HH:mm");
}

export function isExpired(date: Date | string): boolean {
  return isPast(toDate(date));
}

export function timeAgo(date: Date | string): string {
  return formatDistanceToNow(toDate(date), { addSuffix: true });
}
