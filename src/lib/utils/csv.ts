/**
 * Exports rows as a UTF-8 BOM CSV file while escaping spreadsheet formula injection.
 */
export function downloadCsv(
  filename: string,
  headers: string[],
  rows: string[][]
): void {
  const escapeCell = (val: string) => {
    const safe = val.replace(/^[=+\-@]/, "'$&").replace(/"/g, '""');
    return `"${safe}"`;
  };

  const lines = [headers, ...rows].map((row) => row.map(escapeCell).join(","));
  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
