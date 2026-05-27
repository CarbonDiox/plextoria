export function DocTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto mb-4">
      <table className="w-full text-[12px] border-collapse border border-[#2d2b3e] rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-[#0d0d12]">
            {headers.map((h) => (
              <th
                key={h}
                className="text-left text-[10px] font-medium text-[#6a6780] uppercase tracking-widest px-4 py-2.5 border-b border-[#2d2b3e]"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-[#2d2b3e] last:border-b-0 hover:bg-[#1a1825] transition-colors">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-2.5 text-[#b0adc8]">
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
