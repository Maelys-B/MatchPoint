export type SlamTheme = "ao" | "rg" | "wimbledon" | "usopen";

export function getSlamTheme(date: Date): SlamTheme {
  const mois = date.getMonth();
  const jour = date.getDate();
  const md = mois * 100 + jour;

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