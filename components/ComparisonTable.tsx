import RichText from "./RichText";

export interface TableData {
  caption?: string;
  columns: string[];
  rows: string[][];
}

export default function ComparisonTable({ caption, columns, rows }: TableData) {
  return (
    <figure className="flex flex-col gap-3 xl:-mx-28 2xl:-mx-36">
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border">
              {columns.map((col, colIdx) => (
                <th
                  key={col || `col-${colIdx}`}
                  scope="col"
                  className={`py-2 pr-4 align-bottom text-xs font-medium text-muted ${
                    colIdx === 0 ? "sticky left-0 z-10 bg-background" : ""
                  }`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row, rowIdx) => (
              <tr
                key={rowIdx}
                className="group transition-colors hover:bg-foreground/[0.025]"
              >
                {row.map((cell, cellIdx) => (
                  <td
                    key={cellIdx}
                    className={`py-2.5 pr-4 align-top text-[13px] leading-snug ${
                      cell.length <= 16 ? "whitespace-nowrap " : ""
                    }${
                      cellIdx === 0
                        ? "sticky left-0 z-10 bg-background font-medium text-foreground group-hover:bg-neutral-50 dark:group-hover:bg-[#161616]"
                        : "text-foreground/80"
                    }`}
                  >
                    <RichText>{cell}</RichText>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {caption && (
        <figcaption className="text-sm text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
