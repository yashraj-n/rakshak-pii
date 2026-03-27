"use client";

import React, { useState } from "react";
import { ActivityFeed, type ActivityItem } from "@/components/dashboard/ActivityFeed";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

const allActivities: ActivityItem[] = [
  {
    id: "1",
    employeeName: "Sarah Chen",
    employeeInitials: "SC",
    timestamp: "Today, 2:34 PM",
    type: "paste",
    originalText: "My SSN is 123-45-6789 and email sarah@personal.com",
    redactedText: "My SSN is [REDACTED] and email [REDACTED]",
  },
  {
    id: "2",
    employeeName: "James Wilson",
    employeeInitials: "JW",
    timestamp: "Today, 2:26 PM",
    type: "typing",
    originalText: "Credit card: 4111-1111-1111-1111",
    redactedText: "Credit card: [REDACTED]",
  },
  {
    id: "3",
    employeeName: "Priya Patel",
    employeeInitials: "PP",
    timestamp: "Today, 2:19 PM",
    type: "paste",
    originalText: "Contact at +1-555-0123 or priya@gmail.com",
    redactedText: "Contact at [REDACTED] or [REDACTED]",
  },
  {
    id: "4",
    employeeName: "Marcus Brown",
    employeeInitials: "MB",
    timestamp: "Today, 2:02 PM",
    type: "typing",
    originalText: "License number D1234567",
    redactedText: "License number [REDACTED]",
  },
  {
    id: "5",
    employeeName: "Emily Zhao",
    employeeInitials: "EZ",
    timestamp: "Today, 1:45 PM",
    type: "paste",
    originalText: "1234 Oak Street, Apt 5B, New York, NY 10001",
    redactedText: "[REDACTED]",
  },
  {
    id: "6",
    employeeName: "Sarah Chen",
    employeeInitials: "SC",
    timestamp: "Today, 1:30 PM",
    type: "typing",
    originalText: "My passport number is AB1234567",
    redactedText: "My passport number is [REDACTED]",
  },
  {
    id: "7",
    employeeName: "James Wilson",
    employeeInitials: "JW",
    timestamp: "Today, 12:55 PM",
    type: "paste",
    originalText: "Bank account: 12345678901234, routing: 021000021",
    redactedText: "Bank account: [REDACTED], routing: [REDACTED]",
  },
  {
    id: "8",
    employeeName: "Priya Patel",
    employeeInitials: "PP",
    timestamp: "Yesterday, 5:40 PM",
    type: "paste",
    originalText: "DOB: 03/15/1990, SSN: 987-65-4321",
    redactedText: "DOB: [REDACTED], SSN: [REDACTED]",
  },
];

const employees = [
  { id: "all", name: "All Employees" },
  { id: "SC", name: "Sarah Chen" },
  { id: "JW", name: "James Wilson" },
  { id: "PP", name: "Priya Patel" },
  { id: "MB", name: "Marcus Brown" },
  { id: "EZ", name: "Emily Zhao" },
];

export default function ActivityPage() {
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [date, setDate] = useState<Date | undefined>(undefined);

  const filtered =
    selectedEmployee === "all"
      ? allActivities
      : allActivities.filter(
          (a) => a.employeeInitials === selectedEmployee
        );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Employee Activity</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Monitor and review PII redaction events across your organization
        </p>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl border border-border bg-card">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <Select
          value={selectedEmployee}
          onValueChange={(v) => setSelectedEmployee(v ?? "all")}
        >
          <SelectTrigger className="w-[200px] bg-muted/30 border-border">
            <SelectValue placeholder="Filter by employee" />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            {employees.map((emp) => (
              <SelectItem key={emp.id} value={emp.id}>
                {emp.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Popover>
          <PopoverTrigger render={
            <Button
              variant="outline"
              className={cn(
                "w-[200px] justify-start text-left font-normal bg-muted/30 border-border",
                !date && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date
                ? date.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : "Pick a date"}
            </Button>
          } />
          <PopoverContent className="w-auto p-0 bg-card border-border" align="start">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        {(selectedEmployee !== "all" || date) && (
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            onClick={() => {
              setSelectedEmployee("all");
              setDate(undefined);
            }}
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Feed */}
      <ActivityFeed activities={filtered} />
    </div>
  );
}
