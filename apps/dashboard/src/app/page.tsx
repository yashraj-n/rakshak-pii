"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Zap,
  Lock,
  EyeOff,
  ServerCrash,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { BackgroundBeams } from "@/components/aceternity/background-beams";
import { SpotlightCard } from "@/components/aceternity/spotlight-card";

export default function LandingPage() {
  return (
    <div className="min-h-screen text-foreground selection:bg-[#C6A85E]/20 overflow-hidden" style={{ background: "#0A0A0A" }}>

      {/* Dynamic Background Effect */}
      <BackgroundBeams />

      {/* Navbar */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-[#2A2F3A]/20" style={{ background: "rgba(10, 10, 10, 0.6)", backdropFilter: "blur(24px)" }}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: "rgba(198, 168, 94, 0.15)",
                border: "1px solid rgba(198, 168, 94, 0.25)",
                boxShadow: "0 0 20px -4px rgba(198, 168, 94, 0.2)",
              }}
            >
              <ShieldCheck className="w-5 h-5" style={{ color: "#C6A85E" }} />
            </div>
            <span className="font-bold text-lg tracking-tight" style={{ color: "#EDEDED" }}>Rakshak</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium" style={{ color: "#9AA0A6" }}>
            <a href="#features" className="hover:text-[#EDEDED] transition-colors duration-200">Features</a>
            <a href="#how-it-works" className="hover:text-[#EDEDED] transition-colors duration-200">Technology</a>
            <a href="#compliance" className="hover:text-[#EDEDED] transition-colors duration-200">Compliance</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium transition-colors duration-200" style={{ color: "#9AA0A6" }}>
              Sign In
            </Link>
            <Link
              href="/overview"
              className="h-9 px-5 rounded-lg flex items-center text-sm font-semibold transition-all duration-200 hover:opacity-90"
              style={{
                background: "#C6A85E",
                color: "#0A0A0A",
              }}
            >
              Enter Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 pt-32 pb-16 flex flex-col items-center justify-center min-h-[90vh]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-8"
            style={{
              background: "rgba(198, 168, 94, 0.08)",
              border: "1px solid rgba(198, 168, 94, 0.15)",
              color: "#C6A85E",
            }}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: "#C6A85E" }} />
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: "#C6A85E" }} />
            </span>
            Rakshak Edge Model V2.0 Now Live
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight"
            style={{ color: "#EDEDED" }}
          >
            Redact PII at the <br className="hidden md:block" />
            <span style={{ color: "#C6A85E" }}>
              Absolute Edge.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
            style={{ color: "#9AA0A6" }}
          >
            Deploy zero-latency, on-device machine learning directly in the browser. Detect and redact sensitive data instantly—before it ever leaves the employee&apos;s machine.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/overview"
              className="group relative w-full sm:w-auto flex h-12 items-center justify-center rounded-xl px-8 text-sm font-semibold transition-all duration-300 hover:scale-[1.02]"
              style={{
                background: "#C6A85E",
                color: "#0A0A0A",
                boxShadow: "0 0 40px -10px rgba(198, 168, 94, 0.4)",
              }}
            >
              Get Started Free
              <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="#features"
              className="group w-full sm:w-auto flex h-12 items-center justify-center rounded-xl px-8 text-sm font-medium transition-all duration-200"
              style={{
                background: "transparent",
                border: "1px solid rgba(198, 168, 94, 0.3)",
                color: "#C6A85E",
              }}
            >
              Explore Features
            </Link>
          </motion.div>
        </div>
      </main>

      {/* Features Bento Grid */}
      <section id="features" className="relative z-10 py-24" style={{ background: "#0A0A0A" }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4" style={{ color: "#EDEDED" }}>Enterprise-Grade Security.</h2>
            <p className="text-lg" style={{ color: "#9AA0A6" }}>Designed for scale. Built for compliance.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <SpotlightCard className="md:col-span-2 p-8 flex flex-col justify-between overflow-hidden relative group">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: "linear-gradient(135deg, rgba(198, 168, 94, 0.06) 0%, transparent 100%)" }} />
              <div className="relative z-10">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                  style={{ background: "rgba(198, 168, 94, 0.1)", border: "1px solid rgba(198, 168, 94, 0.2)" }}
                >
                  <Zap className="w-6 h-6" style={{ color: "#C6A85E" }} />
                </div>
                <h3 className="text-2xl font-bold mb-3" style={{ color: "#EDEDED" }}>Zero-Latency Detection</h3>
                <p className="max-w-md" style={{ color: "#9AA0A6" }}>
                  Our WebAssembly-powered ONNX models execute locally in milliseconds. Whether typing in an email or pasting into a web app, PII is captured instantly.
                </p>
              </div>
              <div
                className="mt-8 relative z-10 p-4 rounded-xl overflow-hidden"
                style={{
                  background: "rgba(10, 10, 10, 0.6)",
                  border: "1px solid rgba(42, 47, 58, 0.2)",
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#E05252" }} />
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#E0B84C" }} />
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#3FAF7A" }} />
                </div>
                <code className="text-sm block" style={{ color: "#9AA0A6" }}>
                  <span style={{ color: "#C6A85E" }}>const</span> <span style={{ color: "#EDEDED" }}>userText</span> = <span style={{ color: "#3FAF7A" }}>&quot;My ID is 123-456-7890&quot;</span>;
                  <br />
                  <span style={{ color: "#C6A85E" }}>await</span> engine.<span style={{ color: "#EDEDED" }}>redact</span>(userText);
                  <br />
                  <span style={{ color: "#9AA0A6" }}>// Output: &quot;My ID is [REDACTED]&quot;</span>
                </code>
              </div>
            </SpotlightCard>

            {/* Feature 2 */}
            <div
              className="rounded-2xl p-8 sm:p-10 flex flex-col justify-center gold-border-glow transition-all"
              style={{
                background: "#12141A",
                border: "1px solid rgba(42, 47, 58, 0.2)",
              }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                style={{ background: "rgba(74, 144, 226, 0.1)", border: "1px solid rgba(74, 144, 226, 0.2)" }}
              >
                <ServerCrash className="w-6 h-6" style={{ color: "#4A90E2" }} />
              </div>
              <h3 className="text-xl font-bold mb-3" style={{ color: "#EDEDED" }}>No Server Round-Trips</h3>
              <p style={{ color: "#9AA0A6" }}>
                By moving the redaction process directly to the browser, we eliminate the need to send sensitive data to an external API, preventing data-in-transit vulnerabilities.
              </p>
            </div>

            {/* Feature 3 */}
            <SpotlightCard className="p-8 group">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                style={{ background: "rgba(63, 175, 122, 0.1)", border: "1px solid rgba(63, 175, 122, 0.2)" }}
              >
                <Lock className="w-6 h-6" style={{ color: "#3FAF7A" }} />
              </div>
              <h3 className="text-xl font-bold mb-3" style={{ color: "#EDEDED" }}>Compliance Ready</h3>
              <p style={{ color: "#9AA0A6" }}>
                Simplify GDPR, HIPAA, and CCPA compliance effortlessly. Prevent accidental leaks across thousands of employees instantly.
              </p>
            </SpotlightCard>

            {/* Feature 4 */}
            <SpotlightCard className="md:col-span-2 p-8 group overflow-hidden relative">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 relative z-10"
                style={{ background: "rgba(224, 184, 76, 0.1)", border: "1px solid rgba(224, 184, 76, 0.2)" }}
              >
                <EyeOff className="w-6 h-6" style={{ color: "#E0B84C" }} />
              </div>
              <h3 className="text-2xl font-bold mb-3 relative z-10" style={{ color: "#EDEDED" }}>Total Shadow IT Defense</h3>
              <p className="max-w-lg mb-8 relative z-10" style={{ color: "#9AA0A6" }}>
                Employees copy-pasting code into AI chatbots? Entering customer data into unapproved SaaS? Rakshak monitors all DOM inputs and blocks sensitive data flow everywhere.
              </p>
              <div className="mt-auto relative z-10">
                <Link
                  href="/overview"
                  className="inline-flex items-center text-sm font-semibold transition-colors duration-200 hover:opacity-80"
                  style={{ color: "#C6A85E" }}
                >
                  View Dashboard <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-32 border-t border-[#2A2F3A]/20" style={{ background: "#0A0A0A" }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to bottom, rgba(198, 168, 94, 0.03) 0%, transparent 100%)" }} />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-extrabold mb-6" style={{ color: "#EDEDED" }}>Stop Leaks Before They Start.</h2>
          <p className="text-xl mb-10 max-w-2xl mx-auto" style={{ color: "#9AA0A6" }}>
            Ready to secure your enterprise? Install the extension, invite your team, and gain complete visibility in minutes.
          </p>
          <Link
            href="/overview"
            className="inline-flex h-14 px-10 items-center justify-center rounded-xl text-lg font-bold transition-all duration-300 hover:scale-[1.02]"
            style={{
              background: "#C6A85E",
              color: "#0A0A0A",
              boxShadow: "0 0 40px -8px rgba(198, 168, 94, 0.4)",
            }}
          >
            Access Dashboard
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#2A2F3A]/20 py-10" style={{ background: "#0A0A0A" }}>
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <ShieldCheck className="w-5 h-5" style={{ color: "#C6A85E" }} />
            <span className="font-semibold" style={{ color: "#EDEDED" }}>Rakshak</span>
          </div>
          <p className="text-sm" style={{ color: "#9AA0A6" }}>
            © {new Date().getFullYear()} Rakshak Security. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
