export interface PdfTableColumn { title: string; value: (row: Record<string, string | number>) => string | number }

const clean = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7E]/g, '?');
const escapePdf = (value: string) => clean(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

/** Nombre de la empresa del usuario con sesión (lo guarda AuthContext en sessionStorage). */
function empresaActual(): string {
  try {
    const u = JSON.parse(sessionStorage.getItem('sigem_user') ?? 'null') as { empresa?: string } | null;
    return (u?.empresa ?? 'SIGEM-Pyme').toUpperCase();
  } catch {
    return 'SIGEM-Pyme';
  }
}

export function createPdf(title: string, headers: string[], rows: string[][], filename: string, total?: number, notice = 'Documento interno. No es documento tributario.') {
  const enc = new TextEncoder();
  const commands = ['BT /F1 16 Tf 48 790 Td (' + escapePdf(empresaActual()) + ') Tj /F1 13 Tf 0 -24 Td (' + escapePdf(title) + ') Tj /F1 9 Tf 0 -18 Td (' + escapePdf(`Fecha: ${new Date().toLocaleDateString('es-CL')}`) + ') Tj'];
  let y = 716;
  const line = (text: string) => { commands.push(`1 0 0 1 48 ${y} Tm (${escapePdf(text.slice(0, 105))}) Tj`); y -= 16; };
  line(headers.join(' | ')); line('-'.repeat(95));
  rows.forEach((row) => { if (y < 76) return; line(row.join(' | ')); });
  if (total !== undefined) { y -= 5; line(`TOTAL: ${new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(total)}`); }
  y = Math.min(y - 8, 48); line(notice); commands.push('ET');
  const stream = commands.join('\n');
  const objects = [`<< /Type /Catalog /Pages 2 0 R >>`, `<< /Type /Pages /Kids [3 0 R] /Count 1 >>`, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>`, `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`, `<< /Length ${enc.encode(stream).length} >>\nstream\n${stream}\nendstream`];
  let pdf = '%PDF-1.4\n'; const offsets = [0];
  objects.forEach((obj, i) => { offsets.push(enc.encode(pdf).length); pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`; });
  const xref = enc.encode(pdf).length; pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([enc.encode(pdf)], { type: 'application/pdf' })); link.download = filename; link.click(); URL.revokeObjectURL(link.href);
}
