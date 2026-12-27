import React from "react";
import { EmptyState } from "./StatusTag";

export function ResponsiveTable({
  headers,
  rows,
  emptyMessage,
  caption,
}: {
  headers: string[];
  rows: React.ReactNode[][];
  emptyMessage: string;
  caption?: string;
}) {
  if (!rows.length) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={caption || "Data table"}
      className="hm-table-wrap"
    >
      <table className="hm-table">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr>
            {headers.map((col, idx) => (
              <th key={idx}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, rIdx) => (
            <tr key={rIdx}>
              {cells.map((cell, cIdx) => (
                <td key={cIdx} data-label={headers[cIdx] || ""}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
