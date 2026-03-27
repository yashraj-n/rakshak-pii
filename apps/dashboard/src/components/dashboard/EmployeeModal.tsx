"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { BackgroundGradient } from "@/components/aceternity/background-gradient";
import { Copy, Check, UserPlus } from "lucide-react";

interface EmployeeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { name: string; email: string }) => void;
  createdEnterpriseCode: string | null;
  submitError: string;
  isSubmitting: boolean;
}

export function EmployeeModal({
  open,
  onOpenChange,
  onSubmit,
  createdEnterpriseCode,
  submitError,
  isSubmitting,
}: EmployeeModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const reset = () => {
    setName("");
    setEmail("");
    setCopied(false);
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email = "Invalid email address";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    onSubmit({ name: name.trim(), email: email.trim() });
  };

  const handleCopy = async () => {
    if (!createdEnterpriseCode) return;
    await navigator.clipboard.writeText(createdEnterpriseCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) reset();
        onOpenChange(o);
      }}
    >
      <DialogContent
        className="sm:max-w-md"
        style={{
          background: "#12141A",
          border: "1px solid rgba(42, 47, 58, 0.3)",
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2" style={{ color: "#EDEDED" }}>
              <UserPlus className="w-5 h-5" style={{ color: "#C6A85E" }} />
              Add Employee
            </DialogTitle>
            <DialogDescription style={{ color: "#9AA0A6" }}>
              {createdEnterpriseCode
                ? "Employee added. Share the enterprise code below."
                : "Enter the employee details to generate an enterprise code."}
            </DialogDescription>
          </DialogHeader>

          {!createdEnterpriseCode ? (
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              {submitError ? (
                <div
                  className="rounded-md px-4 py-3 text-sm"
                  style={{
                    background: "rgba(224, 82, 82, 0.1)",
                    border: "1px solid rgba(224, 82, 82, 0.25)",
                    color: "#E05252",
                  }}
                >
                  {submitError}
                </div>
              ) : null}
              <div className="space-y-2">
                <Label htmlFor="emp-name" className="text-sm" style={{ color: "#EDEDED" }}>
                  Full Name
                </Label>
                <Input
                  id="emp-name"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  className="gold-focus-ring"
                  style={{
                    background: "rgba(26, 29, 36, 0.5)",
                    borderColor: "rgba(42, 47, 58, 0.3)",
                    color: "#EDEDED",
                  }}
                  disabled={isSubmitting}
                />
                {errors.name && (
                  <p className="text-xs" style={{ color: "#E05252" }}>{errors.name}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="emp-email" className="text-sm" style={{ color: "#EDEDED" }}>
                  Email Address
                </Label>
                <Input
                  id="emp-email"
                  type="email"
                  placeholder="john@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  className="gold-focus-ring"
                  style={{
                    background: "rgba(26, 29, 36, 0.5)",
                    borderColor: "rgba(42, 47, 58, 0.3)",
                    color: "#EDEDED",
                  }}
                  disabled={isSubmitting}
                />
                {errors.email && (
                  <p className="text-xs" style={{ color: "#E05252" }}>{errors.email}</p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full font-semibold"
                style={{ background: "#C6A85E", color: "#0A0A0A" }}
                disabled={isSubmitting}
              >
                Generate Enterprise Code
              </Button>
            </form>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#9AA0A6" }}>
                  Employee
                </p>
                <p className="text-sm" style={{ color: "#EDEDED" }}>{name} ({email})</p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#9AA0A6" }}>
                  Enterprise Code
                </p>
                <BackgroundGradient containerClassName="w-full" className="w-full">
                  <div
                    className="flex items-center justify-between rounded-xl px-4 py-3"
                    style={{ background: "#12141A" }}
                  >
                    <code className="text-lg font-mono font-bold tracking-wider" style={{ color: "#C6A85E" }}>
                      {createdEnterpriseCode}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 hover:bg-[#1A1D24]"
                      style={{ color: "#9AA0A6" }}
                      onClick={handleCopy}
                    >
                      {copied ? (
                        <Check className="w-4 h-4" style={{ color: "#3FAF7A" }} />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </BackgroundGradient>
              </div>

              <Button
                onClick={() => {
                  reset();
                  onOpenChange(false);
                }}
                className="w-full"
                style={{
                  background: "transparent",
                  border: "1px solid rgba(198, 168, 94, 0.4)",
                  color: "#C6A85E",
                }}
              >
                Done
              </Button>
            </div>
          )}
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
