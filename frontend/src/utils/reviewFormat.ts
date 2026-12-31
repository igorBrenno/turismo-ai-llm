// O scraper devolve a data em ISO (2026-11-26T13:36:11.139Z); mostramos só o dia, no formato brasileiro
export function formatReviewDate(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('pt-BR');
}

// O texto das reviews vem do Google com quebras de linha como <br>; troca por \n (exibido com whitespace-pre-line)
export function formatReviewText(text?: string): string {
  return (text ?? '').replace(/<br\s*\/?>/gi, '\n').trim();
}
