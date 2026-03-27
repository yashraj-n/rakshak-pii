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

function generateCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const seg = (len: number) =>
    Array.from({ length: len }, () =>
      chars[Math.floor(Math.random() * chars.length)]
    ).join("");
  return `ENT-${seg(4)}-${seg(4)}-${seg(4)}`;
}

interface EmployeeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: { name: string; email: string; code: string }) => void;
}

export function EmployeeModal({ open, onOpenChange, onSubmit }: EmployeeModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const reset = () => {
    setName("");
    setEmail("");
    setGeneratedCode(null);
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

    const code = generateCode();
    setGeneratedCode(code);
    onSubmit({ name: name.trim(), email: email.trim(), code });
  };

  const handleCopy = async () => {
    if (!generatedCode) return;
    await navigator.clipboard.writeText(generatedCode);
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
              {generatedCode
                ? "Employee added. Share the enterprise code below."
                : "Enter the employee details to generate an enterprise code."}
            </DialogDescription>
          </DialogHeader>

          {!generatedCode ? (
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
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
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email}</p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-500 text-white"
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
                      {generatedCode}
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
