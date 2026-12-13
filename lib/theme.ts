export type SlamTheme = "ao" | "rg" | "wimbledon" | "usopen";

export function getSlamTheme(date: Date): SlamTheme {
  const month = date.getMonth();
  const day = date.getDate();
  const md = month * 100 + day;

  if (md >= 815 || md <= 31) {
    return "ao";
  }
  if ( md <= 507) {
    return "rg";
  }
  if ( md <= 614 ) {
    return "wimbledon";
  }
  return "usopen";
}