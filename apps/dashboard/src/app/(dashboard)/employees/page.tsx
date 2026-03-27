"use client";

import React, { useState } from "react";
import { EmployeeTable, type Employee } from "@/components/dashboard/EmployeeTable";
import { EmployeeModal } from "@/components/dashboard/EmployeeModal";
import { UserPlus } from "lucide-react";
import { useCreateEmployeeMutation, useEmployeesQuery } from "@/lib/employee/hooks";
import { Search } from "lucide-react";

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#EDEDED" }}>Employees</h1>
          <p className="text-sm mt-1" style={{ color: "#9AA0A6" }}>
            Manage your team and their enterprise access codes
          </p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="relative group hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9AA0A6]" />
            <input
              className="h-10 w-64 rounded-lg pl-10 pr-4 text-sm outline-none transition-all duration-200 placeholder:text-[#9AA0A6]/50 gold-focus-ring"
              style={{
                background: "#12141A",
                border: "1px solid rgba(42, 47, 58, 0.3)",
                color: "#EDEDED",
              }}
              placeholder="Search employees..."
              type="text"
            />
          </div>
          <button
            onClick={() => {
              setCreatedEnterpriseCode(null);
              setSubmitError("");
              setModalOpen(true);
            }}
            className="h-10 px-5 rounded-lg flex items-center gap-2 font-semibold text-sm transition-all duration-200 hover:opacity-90"
            style={{
              background: "#C6A85E",
              color: "#0A0A0A",
            }}
          >
            <UserPlus className="w-4 h-4" />
            Add Employee
          </button>
        </div>
      </div>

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
