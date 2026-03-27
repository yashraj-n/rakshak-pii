"use client";

import React, { useState } from "react";
import { EmployeeTable, type Employee } from "@/components/dashboard/EmployeeTable";
import { EmployeeModal } from "@/components/dashboard/EmployeeModal";
import { MovingBorder } from "@/components/aceternity/moving-border";
import { UserPlus } from "lucide-react";
import { useCreateEmployeeMutation, useEmployeesQuery } from "@/lib/employee/hooks";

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
          <h1 className="text-2xl font-bold text-foreground">Employees</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your team and their enterprise access codes
          </p>
        </div>
        <div className="flex gap-4 items-center">
          <div className="relative group hidden sm:block">
            <span className="absolute inset-y-0 left-3 flex items-center text-on-surface-variant">
              <span className="material-symbols-outlined text-sm">search</span>
            </span>
            <input
              className="bg-surface-container-low outline-none border border-outline-variant/10 rounded-lg pl-10 pr-4 py-1.5 h-10 text-sm w-64 focus:ring-2 focus:ring-primary/40 transition-all placeholder:text-on-surface-variant/50 text-on-surface"
              placeholder="Search employees..."
              type="text"
            />
          </div>
          <MovingBorder
            containerClassName="h-10"
            className="bg-brand-950 text-brand-300 hover:text-white font-semibold gap-2"
            onClick={() => {
              setCreatedEnterpriseCode(null);
              setSubmitError("");
              setModalOpen(true);
            }}
          >
            <UserPlus className="w-4 h-4" />
            Add Employee
          </MovingBorder>
        </div>
      </div>

      {/* Table */}
      {employeesQuery.isLoading ? (
        <div className="text-sm text-muted-foreground">Loading employees...</div>
      ) : employeesQuery.isError ? (
        <div className="text-sm text-red-400">{employeesQuery.error.message}</div>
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
