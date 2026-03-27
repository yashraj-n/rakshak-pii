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
  Globe2,
  Cpu
} from "lucide-react";
import { BackgroundBeams } from "@/components/aceternity/background-beams";
import { MovingBorder } from "@/components/aceternity/moving-border";
import { BackgroundGradient } from "@/components/aceternity/background-gradient";
import { SpotlightCard } from "@/components/aceternity/spotlight-card";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-brand-500/30 overflow-hidden">
      
      {/* Dynamic Background Effect */}
      <BackgroundBeams />

      {/* Navbar */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-background/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white glow-text">Cipathon Guard</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">Technology</a>
            <a href="#compliance" className="hover:text-white transition-colors">Compliance</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors">
              Sign In
            </Link>
            <Link href="/overview">
              <MovingBorder 
                as="button"
                className="bg-transparent"
                containerClassName="w-32"
                borderClassName="bg-[conic-gradient(from_0deg,transparent_0_340deg,#06B6D4_360deg)]"
              >
                Enter Dashboard
              </MovingBorder>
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
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-cyan-400 mb-8 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            Cipathon Edge Model V2.0 Now Live
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-8 leading-tight"
          >
            Redact PII at the <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-cyan-400 to-purple-500 animate-gradient">
              Absolute Edge.
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Deploy zero-latency, on-device machine learning directly in the browser. Detect and redact sensitive data instantly—before it ever leaves the employee&apos;s machine.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/overview" className="group relative w-full sm:w-auto flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-brand-500 to-cyan-500 px-8 text-sm font-semibold text-white shadow-[0_0_40px_-10px_rgba(6,182,212,0.5)] transition-all hover:scale-105 hover:shadow-[0_0_60px_-15px_rgba(6,182,212,0.7)]">
              Get Started Free
              <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="#features" className="group w-full sm:w-auto flex h-12 items-center justify-center rounded-xl bg-white/5 border border-white/10 px-8 text-sm font-medium text-white transition-all hover:bg-white/10">
              Explore Features
            </Link>
          </motion.div>
        </div>
      </main>

      {/* Features Bento Grid */}
      <section id="features" className="relative z-10 py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">Enterprise-Grade Security.</h2>
            <p className="text-muted-foreground text-lg">Designed for scale. Built for compliance.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <SpotlightCard className="md:col-span-2 p-8 flex flex-col justify-between overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center mb-6">
                  <Zap className="w-6 h-6 text-brand-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Zero-Latency Detection</h3>
                <p className="text-muted-foreground max-w-md">
                  Our WebAssembly-powered ONNX models execute locally in milliseconds. Whether typing in an email or pasting into a web app, PII is captured instantly.
                </p>
              </div>
              <div className="mt-8 relative z-10 p-4 rounded-xl border border-white/5 bg-black/40 backdrop-blur-sm shadow-inner overflow-hidden">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                </div>
                <code className="text-sm text-gray-300 block">
                  <span className="text-purple-400">const</span> <span className="text-cyan-400">userText</span> = <span className="text-green-300">"My ID is 123-456-7890"</span>;
                  <br/>
                  <span className="text-purple-400">await</span> engine.<span className="text-cyan-400">redact</span>(userText);
                  <br/>
                  <span className="text-brand-400">// Output: "My ID is [REDACTED]"</span>
                </code>
              </div>
            </SpotlightCard>

            {/* Feature 2 */}
            <BackgroundGradient className="rounded-[22px] h-full">
              <div className="h-full rounded-[20px] p-8 sm:p-10 bg-black/60 backdrop-blur-xl border border-white/5 flex flex-col justify-center">
                <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center mb-6">
                  <ServerCrash className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">No Server Round-Trips</h3>
                <p className="text-muted-foreground">
                  By moving the redaction process directly to the browser, we eliminate the need to send sensitive data to an external API, preventing data-in-transit vulnerabilities.
                </p>
              </div>
            </BackgroundGradient>

            {/* Feature 3 */}
            <SpotlightCard className="p-8 group">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mb-6">
                <Lock className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Compliance Ready</h3>
              <p className="text-muted-foreground">
                Simplify GDPR, HIPAA, and CCPA compliance effortlessly. Prevent accidental leaks across thousands of employees instantly.
              </p>
            </SpotlightCard>

            {/* Feature 4 */}
            <SpotlightCard className="md:col-span-2 p-8 group overflow-hidden relative">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center mb-6 relative z-10">
                <EyeOff className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Total Shadow IT Defense</h3>
              <p className="text-muted-foreground max-w-lg mb-8 relative z-10">
                Employees copy-pasting code into AI chatbots? Entering customer data into unapproved SaaS? Cipathon Guard monitors all DOM inputs and blocks sensitive data flow everywhere.
              </p>
              <div className="mt-auto relative z-10">
                <Link href="/overview" className="inline-flex items-center text-sm font-semibold text-purple-400 hover:text-purple-300 transition-colors">
                  View Dashboard <ChevronRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-32 bg-background border-t border-white/5">
         <div className="absolute inset-0 bg-gradient-to-b from-brand-500/5 to-background pointer-events-none" />
         <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
            <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-6">Stop Leaks Before They Start.</h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Ready to secure your enterprise? Install the extension, invite your team, and gain complete visibility in minutes.
            </p>
            <Link href="/overview">
              <MovingBorder
                as="button"
                className="bg-transparent"
                borderClassName="bg-[conic-gradient(from_0deg,transparent_0_340deg,#A855F7_360deg)]"
                containerClassName="h-14 w-48 text-lg font-bold shadow-[0_0_30px_-5px_#A855F7]"
              >
                Access Dashboard
              </MovingBorder>
            </Link>
         </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 bg-background py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <ShieldCheck className="w-5 h-5 text-brand-500" />
            <span className="font-semibold text-white">Cipathon Guard</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Cipathon Security. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
