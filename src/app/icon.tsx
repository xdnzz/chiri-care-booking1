import { brandIcon, iconContentType, iconResponse, iconSize } from "@/app/icon-mark";

export const size = iconSize;
export const contentType = iconContentType;

export default function Icon() {
  return iconResponse(brandIcon("maple"));
}
