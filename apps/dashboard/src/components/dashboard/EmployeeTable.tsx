"use client";

import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Copy, Check } from "lucide-react";
import Link from "next/link";

export interface Employee {
  id: string;
  name: string;
  email: string;
  enterpriseCode: string;
  status: "active" | "inactive";
  allowedDomains?: string[];
  lastActive?: string;
}

interface EmployeeTableProps {
  employees: Employee[];
  searchQuery?: string;
}

function HighlightText({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const parts = text.split(new RegExp(`(${query})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <span key={i} className="bg-[#C6A85E]/20 text-[#C6A85E] rounded-sm px-[2px] font-semibold">{part}</span>
        ) : (
          part
        )
      )}
    </>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-7 w-7 hover:bg-[#1A1D24] btn-soc-node"
      style={{ color: "#9AA0A6" }}
      onClick={handleCopy}
    >
      {copied ? (
        <Check className="w-3.5 h-3.5" style={{ color: "#3FAF7A" }} />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
    </Button>
  );
}

export function EmployeeTable({ employees, searchQuery = "" }: EmployeeTableProps) {
  return (
    <div className="w-full">
      <Table className="[&_tr]:border-b-[rgba(42,47,58,0.15)]">
        <TableHeader>
          <TableRow className="bg-transparent hover:bg-transparent" style={{ borderBottomColor: "rgba(42, 47, 58, 0.2)" }}>
            <TableHead className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#9AA0A6" }}>
              Name
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#9AA0A6" }}>
              Email
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#9AA0A6" }}>
              Enterprise Code
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#9AA0A6" }}>
              Status
            </TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-right" style={{ color: "#9AA0A6" }}>
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="text-center py-12"
                style={{ color: "#9AA0A6" }}
              >
                No employees added yet. Click &quot;Add Employee&quot; to get started.
              </TableCell>
            </TableRow>
          ) : (
            employees.map((emp) => (
              <TableRow
                key={emp.id}
                className="table-row-hover transition-colors"
                style={{ borderBottomColor: "rgba(42, 47, 58, 0.12)" }}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                      style={{
                        background: "rgba(198, 168, 94, 0.1)",
                        color: "#C6A85E",
                      }}
                    >
                      {emp.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                    <span className="font-medium" style={{ color: "#EDEDED" }}>
                      <HighlightText text={emp.name} query={searchQuery} />
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-sm" style={{ color: "#9AA0A6" }}>
                  <HighlightText text={emp.email} query={searchQuery} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <code
                      className="text-xs px-2 py-1 rounded font-mono"
                      style={{
                        background: "#1A1D24",
                        color: "#9AA0A6",
                      }}
                    >
                      <HighlightText text={`${emp.enterpriseCode.substring(0, 9)}****`} query={searchQuery} />
                    </code>
                    <CopyButton text={emp.enterpriseCode} />
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className="text-[10px] font-medium uppercase tracking-wider"
                    style={{
                      background: emp.status === "active" ? "rgba(63, 175, 122, 0.1)" : "rgba(224, 82, 82, 0.1)",
                      color: emp.status === "active" ? "#3FAF7A" : "#E05252",
                      border: `1px solid ${emp.status === "active" ? "rgba(63, 175, 122, 0.2)" : "rgba(224, 82, 82, 0.2)"}`,
                    }}
                  >
                    {emp.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    nativeButton={false}
                    className="gap-1.5 hover:bg-[#1A1D24] btn-soc-node"
                    style={{ color: "#9AA0A6" }}
                    render={<Link href={`/activity?employee=${emp.id}`} />}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Activity
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
