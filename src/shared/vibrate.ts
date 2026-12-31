/** Krótka wibracja telefonu. Komputery i iPhone jej nie obsługują, wtedy nic się nie dzieje. */
export function vibrate(pattern: number | number[]): void {
  if ('vibrate' in navigator) navigator.vibrate(pattern);
}
