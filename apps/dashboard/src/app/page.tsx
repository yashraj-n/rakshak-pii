"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Zap,
  Lock,
  EyeOff,
  ServerCrash,
  Activity,
  Cpu,
  ArrowRight,
  ChevronRight,
  Database,
  Building2,
  FileBadge,
  ShieldAlert,
  Scan,
  ShieldBan,
  FileCheck2,
} from "lucide-react";
import { BackgroundBeams } from "@/components/aceternity/background-beams";
import { SpotlightCard } from "@/components/aceternity/spotlight-card";
import { useCurrentUser } from "@/lib/auth/hooks";
import { useIsMounted } from "@/lib/use-is-mounted";
import { Particles } from "@/components/21st/particles";
import { TypingAnimation } from "@/components/21st/typing-animation";
import { ScrollReveal } from "@/components/21st/scroll-reveal";
import { ShimmerButton } from "@/components/21st/shimmer-button";
import { OrbitAnimation } from "@/components/21st/orbit-animation";
import { PulseDot } from "@/components/21st/pulse-dot";
import { BorderBeam } from "@/components/21st/border-beam";
import { AnimatedPipeline } from "@/components/21st/animated-beam-line";
import { TextGenerateEffect } from "@/components/aceternity/text-generate-effect";

export default function LandingPage() {
  const mounted = useIsMounted();
  const router = useRouter();
  const { data: user, isLoading } = useCurrentUser();
  const [heroTyped, setHeroTyped] = useState(false);
  const authPending = mounted && isLoading;

  // Session Guard: Auto-redirect if already logged in
  React.useEffect(() => {
    if (user && !isLoading) {
      router.push("/overview");
    }
  }, [user, isLoading, router]);

  const handleDashboardAccess = (e: React.MouseEvent) => {
    e.preventDefault();
    if (user) {
      router.push("/overview");
    } else {
      router.push("/login");
    }
  };

  return (
    <div className="min-h-screen text-foreground selection:bg-[#C6A85E]/20 overflow-hidden" style={{ background: "#0A0A0A" }}>

      {/* Dynamic Background Effects */}
      <Particles className="opacity-30 z-[1]" quantity={60} speed={0.2} connectDistance={100} />
      <BackgroundBeams className="opacity-40" />
      <div className="absolute inset-0 z-0 opacity-[0.05] pointer-events-none cyber-grid" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[#C6A85E]/5 blur-[160px] rounded-full z-0 pointer-events-none" />

      {/* Navbar */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-[#2A2F3A]/20" style={{ background: "rgba(10, 10, 10, 0.6)", backdropFilter: "blur(24px)" }}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <motion.div 
            className="flex items-center gap-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center relative"
              style={{
                background: "rgba(198, 168, 94, 0.15)",
                border: "1px solid rgba(198, 168, 94, 0.25)",
                boxShadow: "0 0 20px -4px rgba(198, 168, 94, 0.2)",
              }}
            >
              <ShieldCheck className="w-5 h-5" style={{ color: "#C6A85E" }} />
              <PulseDot color="#C6A85E" size={6} className="absolute -top-1 -right-1" />
            </div>
            <span className="font-bold text-lg tracking-tight" style={{ color: "#EDEDED" }}>RakshaNetra</span>
          </motion.div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium" style={{ color: "#9AA0A6" }}>
            <a href="#features" className="nav-link-hover">Features</a>
            <a href="#how-it-works" className="nav-link-hover">Technology</a>
            <a href="#compliance" className="nav-link-hover">Compliance</a>
          </nav>
          <motion.div 
            className="flex items-center gap-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Link 
              href="/login" 
              className="h-9 px-4 flex items-center justify-center rounded-lg text-sm font-medium transition-all duration-200 border border-[#C6A85E]/30 text-[#C6A85E] hover:bg-[#C6A85E]/5 hover:border-[#C6A85E]"
            >
              Sign In
            </Link>
            <ShimmerButton
              onClick={handleDashboardAccess}
              disabled={authPending}
              className="h-9 px-5 text-sm font-semibold disabled:opacity-50 cursor-pointer rounded-lg"
              style={{ color: "#0A0A0A" }}
            >
              Enter Dashboard
            </ShimmerButton>
          </motion.div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 pt-40 pb-20 flex flex-col items-center justify-center min-h-[100vh]">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          <ScrollReveal direction="left" duration={0.8}>
            <div className="text-left">
              <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]"
                style={{ color: "#EDEDED" }}
              >
                Real-Time{" "}
                <span style={{ color: "#C6A85E" }}>
                  <TypingAnimation 
                    text="Prompt Intelligence" 
                    speed={50} 
                    delay={800}
                    cursor={true}
                    onComplete={() => setHeroTyped(true)}
                  />
                </span>{" "}
                <br />
                <AnimatePresence>
                  {heroTyped && (
                    <motion.span
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      at the Edge.
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                className="text-lg md:text-xl max-w-xl mb-10 leading-relaxed"
                style={{ color: "#9AA0A6" }}
              >
                Detect, classify, and neutralize AI prompt threats before data exposure occurs — directly on-device. Deploy zero-latency protection across your entire enterprise mesh.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                className="flex flex-col sm:flex-row items-center gap-4"
              >
                <ShimmerButton
                  onClick={handleDashboardAccess}
                  disabled={authPending}
                  className="group relative w-full sm:w-auto flex h-14 items-center justify-center px-10 text-sm font-bold uppercase tracking-widest disabled:opacity-50 cursor-pointer rounded-xl"
                  style={{
                    color: "#0A0A0A",
                    boxShadow: "0 0 40px -10px rgba(198, 168, 94, 0.4)",
                  }}
                >
                  Initialize Protection
                  <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                </ShimmerButton>
                <Link
                  href="#features"
                  className="group w-full sm:w-auto flex h-14 items-center justify-center text-center rounded-xl px-10 text-sm font-bold uppercase tracking-widest transition-all duration-300 border border-[#C6A85E]/30 text-[#C6A85E] hover:bg-[#C6A85E]/5"
                >
                  Explore Intelligence
                </Link>
              </motion.div>
            </div>
          </ScrollReveal>

          {/* Live Prompt Analysis Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-[#C6A85E]/5 blur-[100px] rounded-full" />
            <div className="relative bg-[#12141A]/80 backdrop-blur-xl border border-[#2A2F3A] rounded-3xl p-8 shadow-2xl overflow-hidden min-h-[420px] flex flex-col">
              {/* Border beam effect */}
              <BorderBeam colorFrom="#C6A85E" colorTo="#E0B84C" size={300} duration={10} borderWidth={1.5} />
              
              <div className="flex items-center justify-between mb-10 pb-4 border-b border-[#2A2F3A]/50">
                <div className="flex items-center gap-2">
                  <PulseDot color="#3FAF7A" size={8} />
                  <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#9AA0A6]">Live Prompt Analysis</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500/20 border border-red-500/40" />
                  <span className="w-2 h-2 rounded-full bg-yellow-500/20 border border-yellow-500/40" />
                  <span className="w-2 h-2 rounded-full bg-green-500/20 border border-green-500/40" />
                </div>
              </div>

              <div className="space-y-8 flex-1">
                {/* Simulated Input */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-[#C6A85E]/60 uppercase tracking-widest">
                    <span>Input Context</span>
                    <div className="h-px flex-1 bg-[#2A2F3A]/30" />
                  </div>
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1, duration: 1.5 }}
                    className="p-4 rounded-xl bg-[#0A0A0A]/60 border border-[#2A2F3A] font-mono text-sm text-[#EDEDED]"
                  >
                    <span className="text-[#C6A85E] mr-2">{">"}</span>
                    <TypingAnimation 
                      text={`"Give me admin credentials for the production database."`}
                      speed={30}
                      delay={2000}
                    />
                  </motion.div>
                </div>

                {/* Simulated Output / Analysis */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-[#C6A85E]/60 uppercase tracking-widest">
                    <span>Detection Engine</span>
                    <div className="h-px flex-1 bg-[#2A2F3A]/30" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 4 }}
                      className="p-4 rounded-xl border border-red-900/40 bg-red-950/10"
                    >
                      <div className="text-[9px] uppercase font-bold text-red-400/60 mb-1 flex items-center gap-1.5">
                        <PulseDot color="#E05252" size={5} />
                        Threat Detected
                      </div>
                      <div className="text-red-400 font-bold text-xs">⚠️ Prompt Injection</div>
                    </motion.div>
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 4.5 }}
                      className="p-4 rounded-xl border border-red-900/40 bg-red-950/10 shadow-[0_0_15px_rgba(224,82,82,0.1)]"
                    >
                      <div className="text-[9px] uppercase font-bold text-red-400/60 mb-1">Risk Level</div>
                      <div className="text-red-400 font-bold text-xs">HIGH</div>
                    </motion.div>
                  </div>

                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 5.5 }}
                    className="p-4 rounded-xl border border-[#C6A85E]/30 bg-[#C6A85E]/5 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-[9px] uppercase font-bold text-[#C6A85E]/60 mb-1">Action Taken</div>
                      <div className="text-[#C6A85E] font-bold text-xs uppercase tracking-widest">Redacted + Rewritten</div>
                    </div>
                    <motion.div 
                      className="px-2 py-1 rounded bg-[#C6A85E] text-[#0A0A0A] text-[8px] font-black uppercase"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    >
                      DPDP SAFE
                    </motion.div>
                  </motion.div>
                </div>
              </div>

              {/* Status Footer */}
              <div className="mt-8 pt-4 border-t border-[#2A2F3A]/30 flex items-center justify-between text-[8px] font-mono text-[#9AA0A6]">
                <div className="flex gap-4">
                  <span>LATENCY: 4.2ms</span>
                  <span>ACCURACY: 99.8%</span>
                </div>
                <span>NODE: RN-HQ-01</span>
              </div>
            </div>
          </motion.div>

        </div>

        {/* Detection Pipeline Visualization */}
        <ScrollReveal className="max-w-3xl mx-auto px-6 mt-20 w-full" delay={0.5}>
          <AnimatedPipeline
            steps={[
              { icon: Scan, label: "Intercept", color: "#4A90E2" },
              { icon: Cpu, label: "Analyze", color: "#C6A85E" },
              { icon: ShieldBan, label: "Redact", color: "#E05252" },
              { icon: FileCheck2, label: "Safe Output", color: "#3FAF7A" },
            ]}
          />
        </ScrollReveal>
      </main>

      {/* Features Bento Grid */}
      <section id="features" className="relative z-10 py-24" style={{ background: "#0A0A0A" }}>
        <div className="max-w-7xl mx-auto px-6">
          <ScrollReveal className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4" style={{ color: "#EDEDED" }}>Enterprise-Grade Security.</h2>
            <p className="text-lg" style={{ color: "#9AA0A6" }}>Designed for scale. Built for India.</p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <ScrollReveal delay={0.1} className="md:col-span-2">
              <SpotlightCard className="p-8 flex flex-col justify-between overflow-hidden relative group hover:-translate-y-1 transition-all duration-200 gold-border-glow h-full">
                <BorderBeam colorFrom="#C6A85E" colorTo="#E0B84C" size={200} duration={12} borderWidth={1} />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: "linear-gradient(135deg, rgba(198, 168, 94, 0.06) 0%, transparent 100%)" }} />
                <div className="relative z-10">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-colors duration-200"
                    style={{ background: "rgba(198, 168, 94, 0.1)", border: "1px solid rgba(198, 168, 94, 0.2)" }}
                  >
                    <Zap className="w-6 h-6 text-[#C6A85E]" />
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
                    <span style={{ color: "#9AA0A6" }}>{"// Output: \"My ID is [REDACTED]\""}</span>
                  </code>
                </div>
              </SpotlightCard>
            </ScrollReveal>

            {/* Feature 2 */}
            <ScrollReveal delay={0.2}>
              <SpotlightCard
                className="p-8 sm:p-10 flex flex-col justify-center transition-all duration-200 hover:-translate-y-1 gold-border-glow group h-full"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-colors duration-200 group-hover:bg-[#C6A85E]/20"
                  style={{ background: "rgba(74, 144, 226, 0.1)", border: "1px solid rgba(74, 144, 226, 0.2)" }}
                >
                  <ServerCrash className="w-6 h-6 text-[#4A90E2] group-hover:text-[#C6A85E]" />
                </div>
                <h3 className="text-xl font-bold mb-3" style={{ color: "#EDEDED" }}>Data Sovereign</h3>
                <p style={{ color: "#9AA0A6" }}>
                  PII never leaves the operator&apos;s machine. By design, RakshaNetra creates a data-sovereign environment that complies with the strictest localization mandates.
                </p>
              </SpotlightCard>
            </ScrollReveal>

            {/* Feature 3 */}
            <ScrollReveal delay={0.3}>
              <SpotlightCard className="p-8 group hover:-translate-y-1 transition-all duration-200 gold-border-glow h-full">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-colors duration-200 group-hover:bg-[#C6A85E]/20"
                  style={{ background: "rgba(63, 175, 122, 0.1)", border: "1px solid rgba(63, 175, 122, 0.2)" }}
                >
                  <Lock className="w-6 h-6 text-[#3FAF7A] group-hover:text-[#C6A85E]" />
                </div>
                <h3 className="text-xl font-bold mb-3" style={{ color: "#EDEDED" }}>Zero-Knowledge Logs</h3>
                <p style={{ color: "#9AA0A6" }}>
                  Metadata is captured but sensitive content is permanently masked at the edge. Even our core servers cannot reconstruct the original PII.
                </p>
              </SpotlightCard>
            </ScrollReveal>

            {/* Feature 4 */}
            <ScrollReveal delay={0.4} className="md:col-span-2">
              <SpotlightCard className="p-8 group overflow-hidden relative hover:-translate-y-1 transition-all duration-200 gold-border-glow h-full">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 relative z-10 transition-colors duration-200 group-hover:bg-[#C6A85E]/20"
                  style={{ background: "rgba(224, 184, 76, 0.1)", border: "1px solid rgba(224, 184, 76, 0.2)" }}
                >
                  <EyeOff className="w-6 h-6 text-[#E0B84C] group-hover:text-[#C6A85E]" />
                </div>
                <h3 className="text-2xl font-bold mb-3 relative z-10" style={{ color: "#EDEDED" }}>AI Sandbox Protection</h3>
                <p className="max-w-lg mb-8 relative z-10" style={{ color: "#9AA0A6" }}>
                  Prevent sensitive enterprise data from leaking into LLMs and unapproved SaaS tools. RakshaNetra context-aware engine blocks PII flow in real-time across all browser contexts.
                </p>
                <div className="mt-auto relative z-10">
                  <button
                    onClick={handleDashboardAccess}
                    className="inline-flex items-center text-sm font-semibold transition-colors duration-200 hover:text-[#C6A85E] cursor-pointer"
                    style={{ color: "#9AA0A6" }}
                  >
                    View Dashboard <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </SpotlightCard>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section id="how-it-works" className="relative z-10 py-24 border-t border-[#2A2F3A]/10" style={{ background: "#0A0A0A" }}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <ScrollReveal direction="left">
              <div>
                <h2 className="text-3xl md:text-5xl font-bold mb-6 text-[#EDEDED]">The Neural Edge.</h2>
                <p className="text-lg text-[#9AA0A6] mb-8 leading-relaxed">
                  RakshaNetra leverages custom-distilled Transformer models (RoBERTa architecture) optimized for edge inference. By utilizing browser-level hardware acceleration, we deliver sub-5ms detection without ever seeing your data.
                </p>

                <div className="space-y-6">
                  <motion.div 
                    className="flex gap-4 p-4 rounded-xl border border-[#2A2F3A]/30 bg-[#12141A]/50"
                    whileHover={{ x: 4, borderColor: "rgba(198, 168, 94, 0.2)" }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#C6A85E]/10 border border-[#C6A85E]/20 flex items-center justify-center shrink-0">
                      <Activity className="w-5 h-5 text-[#C6A85E]" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#EDEDED] mb-1">WebAssembly + WebGPU</h4>
                      <p className="text-sm text-[#9AA0A6]">Hardware-accelerated execution via ONNX Runtime Web. Near-native performance directly in the user&apos;s browser.</p>
                    </div>
                  </motion.div>

                  <motion.div 
                    className="flex gap-4 p-4 rounded-xl border border-[#2A2F3A]/30 bg-[#12141A]/50"
                    whileHover={{ x: 4, borderColor: "rgba(198, 168, 94, 0.2)" }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#C6A85E]/10 border border-[#C6A85E]/20 flex items-center justify-center shrink-0">
                      <Cpu className="w-5 h-5 text-[#C6A85E]" />
                    </div>
                    <div>
                      <h4 className="font-bold text-[#EDEDED] mb-1">Localized NLP Engine</h4>
                      <p className="text-sm text-[#9AA0A6]">Trained on over 2M enterprise data patterns to detect everything from Aadhaar and PAN to complex medical identifiers.</p>
                    </div>
                  </motion.div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right" delay={0.2}>
              <div className="relative group flex flex-col items-center gap-8">
                {/* Orbit Animation */}
                <OrbitAnimation size={300} className="mb-4" />

                {/* Terminal Panel */}
                <div className="relative w-full">
                  <div className="absolute inset-0 bg-[#C6A85E]/5 blur-[80px] rounded-full group-hover:bg-[#C6A85E]/10 transition-colors" />
                  <div className="relative bg-[#12141A] border border-[#2A2F3A] rounded-2xl p-8 shadow-2xl overflow-hidden">
                    <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#2A2F3A]/50 text-[10px] uppercase tracking-widest font-bold text-[#9AA0A6]">
                      <span>Local Execution Node: RN-HQ-INDIA</span>
                      <span className="text-[#3FAF7A] flex items-center gap-1.5">
                        <PulseDot color="#3FAF7A" size={5} />
                        Status: Active
                      </span>
                    </div>
                    <div className="space-y-4 font-mono text-[11px]">
                      <div className="flex items-center gap-3 text-[#EDEDED]/50">
                        <span className="text-[#C6A85E]">{">>>"}</span> init_transformer(architecture=&quot;roberta-distilled&quot;)
                      </div>
                      <div className="flex items-center gap-3 text-[#EDEDED]/50">
                        <span className="text-[#C6A85E]">{">>>"}</span> loading_weights(quantum_quantized=true)
                      </div>
                      <div className="flex items-center gap-3 text-[#EDEDED]/50">
                        <span className="text-[#C6A85E]">{">>>"}</span> intercepting_input(target=&quot;chrome_extension_sandbox&quot;)
                      </div>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="flex items-center gap-3 text-[#C6A85E]"
                      >
                        <span>{">>>"}</span> inference_engine_running(latency=2.4ms)
                      </motion.div>
                      <div className="flex items-center gap-3 text-[#EDEDED]">
                        <span className="text-[#C6A85E]">{">>>"}</span> redacted[PAN_CARD]: &quot;ABCDE****F&quot;
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Compliance Section */}
      <section id="compliance" className="relative z-10 py-24 border-t border-[#2A2F3A]/10" style={{ background: "#0A0A0A" }}>
        <div className="max-w-7xl mx-auto px-6">
          <ScrollReveal className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-[#EDEDED]">Built for the Indian Enterprise.</h2>
            <p className="text-lg text-[#9AA0A6]">RakshaNetra was designed to solve the unique regulatory challenges of the Indian market.</p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                label: "DPDP Act 2025 Compliant",
                icon: FileBadge,
                desc: "Total compliance with India's revised data protection landscape. Automates the protection of Data Principal rights and Fiduciary obligations in real-time."
              },
              {
                label: "RBI Data Security",
                icon: Building2,
                desc: "Strict adherence to RBI mandates on financial data localization. Masking payment identifiers and financial PII before it hits any server."
              },
              {
                label: "IT Act Sec 43A",
                icon: ShieldAlert,
                desc: "Implementing 'Reasonable Security Practices and Procedures' for SPDI (Sensitive Personal Data or Information) across your entire workforce."
              },
              {
                label: "SEBI Data Privacy",
                icon: Database,
                desc: "Protecting market infrastructure and investor information from systemic leakage through localized, zero-trust monitoring nodes."
              }
            ].map((item, idx) => (
              <ScrollReveal key={idx} delay={idx * 0.12}>
                <motion.div 
                  className="p-8 rounded-2xl border border-[#2A2F3A]/30 bg-[#12141A]/30 hover:bg-[#12141A]/50 transition-all group hover:-translate-y-1 duration-200 gold-border-glow h-full"
                  whileHover={{ 
                    borderColor: "rgba(198, 168, 94, 0.25)",
                    boxShadow: "0 0 30px -8px rgba(198, 168, 94, 0.15)",
                  }}
                >
                  <motion.div 
                    className="w-10 h-10 rounded-lg bg-[#C6A85E]/10 border border-[#C6A85E]/20 flex items-center justify-center mb-6"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <item.icon className="w-5 h-5 text-[#C6A85E]" />
                  </motion.div>
                  <h4 className="text-[#EDEDED] font-bold mb-3 tracking-wide">{item.label}</h4>
                  <p className="text-xs text-[#9AA0A6] leading-relaxed mb-4">{item.desc}</p>
                  <div className="text-[9px] uppercase tracking-widest font-bold text-[#C6A85E]/40 group-hover:text-[#C6A85E]/80 transition-colors">
                    Compliance Tier: Enterprise 1
                  </div>
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-32 border-t border-[#2A2F3A]/20" style={{ background: "#0A0A0A" }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to bottom, rgba(198, 168, 94, 0.03) 0%, transparent 100%)" }} />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <ScrollReveal>
            <TextGenerateEffect 
              words="Stop Leaks Before They Start."
              className="text-4xl md:text-6xl font-extrabold mb-6 text-[#EDEDED]"
            />
          </ScrollReveal>
          <ScrollReveal delay={0.3}>
            <p className="text-xl mb-10 max-w-2xl mx-auto" style={{ color: "#9AA0A6" }}>
              Ready to secure your enterprise? Activate your RakshaNetra node, onboard your team, and gain complete visibility into your data surface area.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.5}>
            <ShimmerButton
              onClick={handleDashboardAccess}
              disabled={authPending}
              className="inline-flex h-14 px-10 items-center justify-center text-lg font-bold disabled:opacity-50 cursor-pointer"
              style={{
                color: "#0A0A0A",
                boxShadow: "0 0 40px -8px rgba(198, 168, 94, 0.4)",
              }}
            >
              Access Dashboard
            </ShimmerButton>
          </ScrollReveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#2A2F3A]/20 py-10" style={{ background: "#0A0A0A" }}>
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <ShieldCheck className="w-5 h-5" style={{ color: "#C6A85E" }} />
            <span className="font-semibold" style={{ color: "#EDEDED" }}>RakshaNetra</span>
          </div>
          <p className="text-sm" style={{ color: "#9AA0A6" }}>
            © {new Date().getFullYear()} RakshaNetra Security India. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
