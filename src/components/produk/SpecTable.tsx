import type { ReactNode } from "react";

export function SpecTable({ title, rows }: { title: string; rows: [string, ReactNode][] }) {
  return (
    <div className="w-full overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
      <div className="bg-midnight px-4 py-3.5 text-sm font-semibold text-midnight-foreground sm:px-6 sm:py-4">
        {title}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-sm sm:table-auto">
          <tbody className="divide-y divide-border">
            {rows.map(([k, v]) => (
              <tr key={k} className="align-top">
                <th
                  scope="row"
                  className="w-32 bg-muted/50 px-4 py-3.5 text-left font-medium text-muted-foreground sm:w-44 sm:px-6 sm:py-4"
                >
                  {k}
                </th>
                <td className="break-words px-4 py-3.5 font-medium text-foreground sm:px-6 sm:py-4">
                  {v}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Rate({ children }: { children: ReactNode }) {
  return <span className="text-base font-extrabold text-gold sm:text-lg">{children}</span>;
}