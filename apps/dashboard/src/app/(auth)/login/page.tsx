"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BackgroundBeams } from "@/components/aceternity/background-beams";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Shield, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Navigate to dashboard (placeholder — no real auth)
    window.location.href = "/";
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Panel — Animated */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-brand-950 items-center justify-center overflow-hidden">
        <BackgroundBeams />
        <div className="relative z-10 px-12 max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center shadow-xl shadow-brand-500/30">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Cipathon Guard</h1>
          </div>
          <p className="text-3xl font-bold text-white leading-tight mb-4">
            Protect your team&apos;s sensitive data in real time
          </p>
          <p className="text-base text-brand-200/70 leading-relaxed">
            Enterprise-grade PII redaction that works silently in the background.
            Monitor, manage, and secure — all from one dashboard.
          </p>
          <div className="flex items-center gap-6 mt-10">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">99.9%</p>
              <p className="text-xs text-brand-300/60">Accuracy</p>
            </div>
            <div className="w-px h-10 bg-brand-700/50" />
            <div className="text-center">
              <p className="text-2xl font-bold text-white">&lt;5ms</p>
              <p className="text-xs text-brand-300/60">Latency</p>
            </div>
            <div className="w-px h-10 bg-brand-700/50" />
            <div className="text-center">
              <p className="text-2xl font-bold text-white">SOC 2</p>
              <p className="text-xs text-brand-300/60">Compliant</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-background">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-foreground">Cipathon Guard</h1>
          </div>

          <h2 className="text-2xl font-bold text-foreground mb-2">Welcome back</h2>
          <p className="text-sm text-muted-foreground mb-8">
            Sign in to your enterprise dashboard
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="login-email" className="text-sm font-medium text-foreground">
                Email
              </Label>
              <Input
                id="login-email"
                type="email"
                placeholder="admin@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 bg-muted/30 border-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password" className="text-sm font-medium text-foreground">
                Password
              </Label>
              <Input
                id="login-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 bg-muted/30 border-border"
                required
              />
            </div>

            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
              <Button
                type="submit"
                className="w-full h-11 bg-brand-600 hover:bg-brand-500 text-white font-semibold shadow-lg shadow-brand-600/25"
              >
                Sign in
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </motion.div>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-8">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-medium text-brand-400 hover:text-brand-300 transition-colors"
            >
              Sign up
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
