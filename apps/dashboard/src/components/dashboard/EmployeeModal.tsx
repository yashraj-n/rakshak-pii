"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
      <DialogContent className="sm:max-w-md bg-card border-border">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <UserPlus className="w-5 h-5 text-brand-400" />
              Add Employee
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {createdEnterpriseCode
                ? "Employee added. Share the enterprise code below."
                : "Enter the employee details to generate an enterprise code."}
            </DialogDescription>
          </DialogHeader>

          {!createdEnterpriseCode ? (
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              {submitError ? (
                <div className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {submitError}
                </div>
              ) : null}
              <div className="space-y-2">
                <Label htmlFor="emp-name" className="text-foreground text-sm">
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
                  className="bg-muted/30 border-border"
                  disabled={isSubmitting}
                />
                {errors.name && (
                  <p className="text-xs text-destructive">{errors.name}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="emp-email" className="text-foreground text-sm">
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
                  className="bg-muted/30 border-border"
                  disabled={isSubmitting}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email}</p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-500 text-white"
                disabled={isSubmitting}
              >
                Generate Enterprise Code
              </Button>
            </form>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  Employee
                </p>
                <p className="text-sm text-foreground">{name} ({email})</p>
              </div>

              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  Enterprise Code
                </p>
                <BackgroundGradient containerClassName="w-full" className="w-full">
                  <div className="flex items-center justify-between bg-card rounded-xl px-4 py-3">
                    <code className="text-lg font-mono font-bold text-foreground tracking-wider">
                      {createdEnterpriseCode}
                    </code>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={handleCopy}
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-emerald-400" />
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
                variant="secondary"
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
