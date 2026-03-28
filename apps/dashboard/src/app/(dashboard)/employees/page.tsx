"use client";

import React, { useState } from "react";
import { EmployeeTable, type Employee } from "@/components/dashboard/EmployeeTable";
import { EmployeeModal } from "@/components/dashboard/EmployeeModal";
import { UserPlus } from "lucide-react";
import { useCreateEmployeeMutation, useEmployeesQuery } from "@/lib/employee/hooks";
import { Search } from "lucide-react";
import { ScrollReveal } from "@/components/21st/scroll-reveal";
import { TypingAnimation } from "@/components/21st/typing-animation";

export default function EmployeesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [createdEnterpriseCode, setCreatedEnterpriseCode] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");
  const employeesQuery = useEmployeesQuery();
  const createEmployeeMutation = useCreateEmployeeMutation();

  const handleAddEmployee = (data: { name: string; email: string }) => {
    setSubmitError("");
    createEmployeeMutation.mutate(data, {
      onSuccess: (employee) => {
        setCreatedEnterpriseCode(employee.enterpriseCode);
      },
      onError: (err) => {
        setSubmitError(err.message);
      },
    });
  };

  const employees: Employee[] = (employeesQuery.data ?? []).map((e) => ({
    id: e.id,
    name: e.name,
    email: e.email,
    enterpriseCode: e.enterpriseCode,
    status: e.status,
  }));

  return (
    <div className="px-8 py-6 space-y-6 w-full">
      {/* Header */}
      <ScrollReveal>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
          <div>
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: "#EDEDED" }}>
              <TypingAnimation text="Enterprise Roster" speed={40} cursor={false} />
            </h1>
            <p className="text-sm mt-2" style={{ color: "#9AA0A6" }}>
              Manage your engineering team and generate secure access tokens.
            </p>
          </div>
          <div className="flex gap-4 items-center self-start md:self-auto mt-2 md:mt-0">
            <div className="relative group hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9AA0A6]" />
              <input
                className="h-11 w-64 rounded-xl pl-10 pr-4 text-sm outline-none transition-all duration-300 placeholder:text-[#9AA0A6]/50 gold-focus-ring"
                style={{
                  background: "#12141A",
                  border: "1px solid rgba(42, 47, 58, 0.4)",
                  color: "#EDEDED",
                }}
                placeholder="Search active personnel..."
                type="text"
              />
            </div>
            <button
              onClick={() => {
                setCreatedEnterpriseCode(null);
                setSubmitError("");
                setModalOpen(true);
              }}
              className="h-11 px-6 rounded-xl flex items-center gap-2 font-bold text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_15px_rgba(198,168,94,0.2)] hover:shadow-[0_0_25px_rgba(198,168,94,0.4)]"
              style={{
                background: "#C6A85E",
                color: "#0A0A0A",
              }}
            >
              <UserPlus className="w-4 h-4" />
              Provision Access
            </button>
          </div>
        </div>
      </ScrollReveal>

      {/* Table */}
      {employeesQuery.isLoading ? (
        <div className="text-sm" style={{ color: "#9AA0A6" }}>Loading employees...</div>
      ) : employeesQuery.isError ? (
        <div className="text-sm" style={{ color: "#E05252" }}>{employeesQuery.error.message}</div>
      ) : (
        <EmployeeTable employees={employees} />
      )}

      {/* Modal */}
      <EmployeeModal
        open={modalOpen}
        onOpenChange={(open) => {
          if (!open) {
            setCreatedEnterpriseCode(null);
            setSubmitError("");
          }
          setModalOpen(open);
        }}
        onSubmit={handleAddEmployee}
        createdEnterpriseCode={createdEnterpriseCode}
        submitError={submitError}
        isSubmitting={createEmployeeMutation.isPending}
      />
    </div>
  );
}
