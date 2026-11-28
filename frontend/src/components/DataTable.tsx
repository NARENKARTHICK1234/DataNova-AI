import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

interface DataTableProps {
  columns: string[];
  data: Record<string, any>[];
  totalRows: number;
  page: number;
  pageSize: number;
  onPageChange: (newPage: number) => void;
  loading?: boolean;
}

export const DataTable: React.FC<DataTableProps> = ({
  columns,
  data,
  totalRows,
  page,
  pageSize,
  onPageChange,
  loading = false
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const totalPages = Math.ceil(totalRows / pageSize) || 1;

  const filteredData = data.filter((row) =>
    columns.some((col) => String(row[col] ?? '').toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="glass-panel rounded-2xl border border-[#7C3AED]/25 overflow-hidden flex flex-col">
      {/* Table Action Bar */}
      <div className="p-4 border-b border-[#7C3AED]/15 flex items-center justify-between gap-4 bg-[#0B1020]/50">
        <div className="flex items-center gap-2 bg-[#11162B] border border-[#1E2642] px-3 py-1.5 rounded-xl text-xs w-72">
          <Search size={14} className="text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search records in page..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent text-white focus:outline-none w-full"
          />
        </div>
        <div className="text-xs text-[#94A3B8]">
          Showing <span className="text-white font-semibold">{data.length}</span> of <span className="text-white font-semibold">{totalRows.toLocaleString()}</span> records
        </div>
      </div>

      {/* Table Grid */}
      <div className="overflow-x-auto max-h-[500px]">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-[#080B16] sticky top-0 z-10 border-b border-[#1E2642]">
            <tr>
              <th className="py-3 px-4 text-[#A855F7] font-semibold uppercase tracking-wider">#</th>
              {columns.map((col) => (
                <th key={col} className="py-3 px-4 text-[#94A3B8] font-semibold uppercase tracking-wider whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E2642]/50">
            {loading ? (
              <tr>
                <td colSpan={columns.length + 1} className="py-12 text-center text-[#94A3B8]">
                  Loading dataset records...
                </td>
              </tr>
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="py-12 text-center text-[#94A3B8]">
                  No records match your search filter.
                </td>
              </tr>
            ) : (
              filteredData.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#11162B]/50 transition-colors">
                  <td className="py-2.5 px-4 text-[#94A3B8]/60 font-mono">{(page - 1) * pageSize + idx + 1}</td>
                  {columns.map((col) => {
                    const val = row[col];
                    const isMissing = val === null || val === undefined || val === '' || val === 'NaN';
                    return (
                      <td key={col} className="py-2.5 px-4 whitespace-nowrap text-[#F8FAFC]">
                        {isMissing ? (
                          <span className="px-2 py-0.5 rounded bg-[#F43F5E]/20 text-[#F43F5E] text-[10px] font-mono">
                            NULL
                          </span>
                        ) : (
                          String(val)
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3 border-t border-[#7C3AED]/15 bg-[#0B1020]/50 flex items-center justify-between text-xs">
        <span className="text-[#94A3B8]">
          Page <span className="text-white font-semibold">{page}</span> of <span className="text-white font-semibold">{totalPages}</span>
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="p-1.5 rounded-lg bg-[#11162B] border border-[#1E2642] text-[#94A3B8] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-lg bg-[#11162B] border border-[#1E2642] text-[#94A3B8] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
