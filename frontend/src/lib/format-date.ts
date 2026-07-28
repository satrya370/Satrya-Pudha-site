export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(new Date(iso));
}
