"use client";

import React, { useState, useMemo } from 'react';
import { ShieldCheck, Pencil, X, Globe, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { useEmployeesQuery, useUpdateDomainsMutation } from '@/lib/employee/hooks';
import { useIsMounted } from '@/lib/use-is-mounted';
import type { Employee } from '@/lib/employee/types';

/* ── Edit Domains Dialog ─────────────────────────────────────────── */

function EditDomainsDialog({
  employee,
  open,
  onClose,
}: {
  employee: Employee;
  open: boolean;
  onClose: () => void;
}) {
  const [domains, setDomains] = useState<string[]>(employee.allowedDomains ?? []);
  const [input, setInput] = useState('');
  const updateMutation = useUpdateDomainsMutation();

  const addDomain = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = input.trim().toLowerCase();
      if (!val || domains.includes(val)) return;
      setDomains(prev => [...prev, val]);
      setInput('');
    }
  };

  const removeDomain = (domain: string) => {
    setDomains(prev => prev.filter(d => d !== domain));
  };

  const handleSave = () => {
    updateMutation.mutate(
      { employeeId: employee.id, allowedDomains: domains },
      {
        onSuccess: () => {
          onClose();
        },
      },
    );
  };

  // Reset state when dialog opens with new employee data
  React.useEffect(() => {
    if (open) {
      setDomains(employee.allowedDomains ?? []);
      setInput('');
    }
  }, [open, employee]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0A0A0A]/80 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-[#12141A] border border-[#2A2F3A] rounded-2xl w-full max-w-lg shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden relative"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-[#2A2F3A]/50 bg-[#0F1115]">
              <div>
                <h2 className="text-lg font-bold text-[#EDEDED] flex items-center gap-2">
                  <Globe className="w-5 h-5 text-[#C6A85E]" />
                  Allowed Domains
                </h2>
                <p className="text-xs text-[#9AA0A6] mt-1">
                  Editing for <span className="text-[#C6A85E] font-semibold">{employee.name}</span>
                </p>
              </div>
              <button onClick={onClose} className="text-[#9AA0A6] hover:text-[#EDEDED] transition-colors p-1 rounded-lg hover:bg-[#1A1D24]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4 overflow-y-auto max-h-[60vh]">
              <div>
                <label className="text-xs font-bold text-[#9AA0A6] uppercase tracking-wider mb-2 block">
                  Whitelisted Domains
                </label>
                <div className="bg-[#0A0A0A] border border-[#2A2F3A] rounded-xl p-2.5 min-h-[52px] flex flex-wrap gap-2 focus-within:border-[#C6A85E]/30 transition-colors">
                  <AnimatePresence mode="popLayout">
                    {domains.map(domain => (
                      <motion.span
                        key={domain}
                        layout
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.15 }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#3FBF7F]/10 border border-[#3FBF7F]/30 text-[#3FBF7F] rounded-lg text-xs font-mono group/chip"
                      >
                        {domain}
                        <button
                          onClick={() => removeDomain(domain)}
                          className="opacity-50 hover:opacity-100 hover:text-white transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </motion.span>
                    ))}
                  </AnimatePresence>
                  <input
                    type="text"
                    placeholder={domains.length === 0 ? 'Type a domain and hit Enter to add...' : 'Add more...'}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={addDomain}
                    className="flex-1 bg-transparent outline-none text-sm text-[#EDEDED] min-w-[150px] font-mono px-1"
                  />
                </div>
                <p className="text-[10px] text-[#9AA0A6]/60 mt-1.5 pl-1">
                  Press <kbd className="px-1 py-0.5 bg-[#1A1D24] rounded text-[#9AA0A6] text-[9px] font-mono">Enter</kbd> to add a domain
                </p>
              </div>

              {domains.length === 0 && (
                <div className="text-center py-6">
                  <Globe className="w-8 h-8 text-[#2A2F3A] mx-auto mb-2" />
                  <p className="text-sm text-[#9AA0A6]/60">No allowed domains configured</p>
                  <p className="text-xs text-[#9AA0A6]/40 mt-0.5">All domains will be monitored</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-[#2A2F3A]/50 bg-[#0F1115] flex items-center justify-between gap-3">
              {updateMutation.isError && (
                <p className="text-xs text-[#E05252] truncate flex-1">{updateMutation.error.message}</p>
              )}
              <div className="flex gap-3 ml-auto">
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-[#9AA0A6] hover:text-[#EDEDED] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                  className="px-6 py-2.5 rounded-xl bg-[#C6A85E] text-[#0A0A0A] text-sm font-bold shadow-[0_0_15px_rgba(198,168,94,0.15)] hover:shadow-[0_0_20px_rgba(198,168,94,0.3)] transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-2"
                >
                  {updateMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Policy Control Panel (TanStack Table) ───────────────────────── */

export function PolicyControlPanel() {
  const mounted = useIsMounted();
  const employeesQuery = useEmployeesQuery();
  const employees = employeesQuery.data ?? [];

  const [sorting, setSorting] = useState<SortingState>([]);
  const [editTarget, setEditTarget] = useState<Employee | null>(null);

  const columns = useMemo<ColumnDef<Employee>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Employee',
        cell: ({ row }) => {
          const emp = row.original;
          const initials = emp.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);

          return (
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                style={{
                  background: 'rgba(198, 168, 94, 0.1)',
                  color: '#C6A85E',
                }}
              >
                {initials}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[#EDEDED] text-sm truncate">{emp.name}</p>
                <p className="text-[11px] text-[#9AA0A6]/70 truncate">{emp.email}</p>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ getValue }) => {
          const status = getValue<string>();
          return (
            <span
              className={cn(
                'inline-flex items-center justify-center text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-md border transition-colors',
                status === 'active'
                  ? 'text-[#3FBF7F] bg-[#3FBF7F]/5 border-[#3FBF7F]/20'
                  : 'text-[#9AA0A6] bg-[#9AA0A6]/5 border-[#9AA0A6]/20',
              )}
            >
              {status}
            </span>
          );
        },
      },
      {
        accessorKey: 'allowedDomains',
        header: 'Allowed Domains',
        cell: ({ getValue }) => {
          const domains = getValue<string[]>() ?? [];
          return (
            <div className="flex flex-wrap gap-1.5 max-w-md">
              {domains.length > 0 ? (
                <>
                  {domains.slice(0, 3).map(site => (
                    <span
                      key={site}
                      className="px-2 py-0.5 rounded text-[10px] font-mono border transition-colors"
                      style={{
                        background: 'rgba(63, 191, 127, 0.05)',
                        color: '#3FBF7F',
                        borderColor: 'rgba(63, 191, 127, 0.2)',
                      }}
                    >
                      {site}
                    </span>
                  ))}
                  {domains.length > 3 && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono text-[#9AA0A6] bg-[#1A1D24] border border-[#2A2F3A]/40">
                      +{domains.length - 3} more
                    </span>
                  )}
                </>
              ) : (
                <span className="text-xs text-[#9AA0A6] italic opacity-50">No domains configured</span>
              )}
            </div>
          );
        },
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex justify-end">
            <button
              onClick={() => setEditTarget(row.original)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#C6A85E] bg-[#C6A85E]/5 border border-[#C6A85E]/20 hover:bg-[#C6A85E]/10 hover:border-[#C6A85E]/40 hover:shadow-[0_0_10px_rgba(198,168,94,0.1)] transition-all duration-200"
            >
              <Pencil className="w-3 h-3" />
              Edit
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: employees,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="surface-card p-6 mt-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#C6A85E]/5 blur-[80px] rounded-full pointer-events-none" />

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6 relative z-10">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-[#EDEDED] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#C6A85E]" />
            Enterprise Policy Control
          </h3>
          <p className="text-sm mt-1 text-[#9AA0A6]">
            Configure zero-trust edge policies — manage allowed domains for each employee.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto border border-[#2A2F3A]/30 rounded-xl bg-[#0A0A0A]/30 backdrop-blur-sm relative z-10 transition-colors duration-300 hover:border-[#2A2F3A]/50">
        {!mounted || employeesQuery.isLoading ? (
          <div className="flex items-center justify-center py-16 gap-3">
            <Loader2 className="w-5 h-5 text-[#C6A85E] animate-spin" />
            <span className="text-sm text-[#9AA0A6]">Loading employees...</span>
          </div>
        ) : employeesQuery.isError ? (
          <div className="flex items-center justify-center py-16">
            <span className="text-sm text-[#E05252]">{employeesQuery.error.message}</span>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id} className="text-xs uppercase tracking-widest border-b border-[#2A2F3A]/30 text-[#9AA0A6]">
                  {headerGroup.headers.map(header => (
                    <th
                      key={header.id}
                      className={cn(
                        'px-5 py-4 font-semibold',
                        header.column.getCanSort() && 'cursor-pointer select-none hover:text-[#EDEDED] transition-colors',
                      )}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() === 'asc' && ' ↑'}
                      {header.column.getIsSorted() === 'desc' && ' ↓'}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-[#2A2F3A]/20">
              {table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-5 py-16 text-center">
                    <Globe className="w-8 h-8 text-[#2A2F3A] mx-auto mb-3" />
                    <p className="text-sm text-[#9AA0A6]">No employees found</p>
                    <p className="text-xs text-[#9AA0A6]/50 mt-1">Add employees from the roster above</p>
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map(row => (
                  <motion.tr
                    key={row.id}
                    className="hover:bg-[#12141A] transition-colors duration-[120ms] ease-out group cursor-pointer"
                    whileHover={{ y: -1 }}
                  >
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id} className="px-5 py-4">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit Dialog */}
      {editTarget && (
        <EditDomainsDialog
          employee={editTarget}
          open={!!editTarget}
          onClose={() => setEditTarget(null)}
        />
      )}
    </div>
  );
}
