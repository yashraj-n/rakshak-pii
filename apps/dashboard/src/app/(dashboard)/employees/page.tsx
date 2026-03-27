"use client";

import React, { useState } from "react";
import { EmployeeTable, type Employee } from "@/components/dashboard/EmployeeTable";
import { EmployeeModal } from "@/components/dashboard/EmployeeModal";
import { MovingBorder } from "@/components/aceternity/moving-border";
import { UserPlus } from "lucide-react";

const initialEmployees: Employee[] = [
  {
    id: "1",
    name: "Sarah Chen",
    email: "sarah.chen@acme.com",
    enterpriseCode: "ENT-A4K9-X2M1-R7P3",
    status: "active",
    lastActive: "2 min ago",
  },
  {
    id: "2",
    name: "James Wilson",
    email: "j.wilson@acme.com",
    enterpriseCode: "ENT-B7L2-Y5N8-S4Q6",
    status: "active",
    lastActive: "8 min ago",
  },
  {
    id: "3",
    name: "Priya Patel",
    email: "priya.p@acme.com",
    enterpriseCode: "ENT-C1M5-Z8O3-T6R9",
    status: "active",
    lastActive: "15 min ago",
  },
  {
    id: "4",
    name: "Marcus Brown",
    email: "m.brown@acme.com",
    enterpriseCode: "ENT-D3N7-W1P6-U8S2",
    status: "inactive",
    lastActive: "2 days ago",
  },
  {
    id: "5",
    name: "Emily Zhao",
    email: "e.zhao@acme.com",
    enterpriseCode: "ENT-E6O4-V3Q9-W2T5",
    status: "active",
    lastActive: "1 hr ago",
  },
];

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [modalOpen, setModalOpen] = useState(false);

  const handleAddEmployee = (data: {
    name: string;
    email: string;
    code: string;
  }) => {
    const newEmployee: Employee = {
      id: String(Date.now()),
      name: data.name,
      email: data.email,
      enterpriseCode: data.code,
      status: "active",
      lastActive: "Just now",
    };
    setEmployees((prev) => [newEmployee, ...prev]);
  };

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
            onClick={() => setModalOpen(true)}
          >
            <UserPlus className="w-4 h-4" />
            Add Employee
          </MovingBorder>
        </div>
      </div>

      {/* Table */}
      <EmployeeTable employees={employees} />

      {/* Modal */}
      <EmployeeModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSubmit={handleAddEmployee}
      />
    </div>
  );
}
