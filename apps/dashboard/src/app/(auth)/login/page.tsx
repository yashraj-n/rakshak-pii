'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Lock, Loader2, Cpu, Activity, Globe, UserPlus, Building2, User } from 'lucide-react';
import { useLoginMutation, useRegisterMutation, useCurrentUser } from '@/lib/auth/hooks';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

const STATUS_MESSAGES = {
  signin: [
    "Awaiting authentication...",
    "Verifying operator credentials...",
    "Establishing encrypted tunnel...",
    "Node authentication in progress...",
  ],
  signup: [
    "Awaiting registration data...",
    "Validating operator identity...",
    "Generating new node credentials...",
    "Synchronizing with security mesh...",
  ]
};

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  
  const [operatorId, setOperatorId] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [confirmAccessKey, setConfirmAccessKey] = useState('');
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [statusIndex, setStatusIndex] = useState(0);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();
  const { data: currentUser } = useCurrentUser();

  const activeMutation = mode === 'signin' ? loginMutation : registerMutation;
  const redirecting = isRedirecting || Boolean(currentUser);
  const isBusy = activeMutation.isPending || redirecting;

  useEffect(() => {
    if (!isBusy) return;
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % 4);
    }, 800);
    return () => clearInterval(interval);
  }, [isBusy]);

  // Session Guard: Auto-redirect if already logged in
  useEffect(() => {
    if (!redirecting) return;
    const timer = setTimeout(() => {
      router.push('/overview');
    }, 800);
    return () => clearTimeout(timer);
  }, [redirecting, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signin') {
      loginMutation.mutate(
        { email: operatorId, password: accessKey },
        {
          onSuccess: () => {
            setIsRedirecting(true);
            setTimeout(() => {
              router.push('/overview');
            }, 1000);
          },
        },
      );
    } else {
      if (accessKey !== confirmAccessKey) {
        alert("Access keys do not match");
        return;
      }
      registerMutation.mutate(
        { 
          email: operatorId, 
          password: accessKey, 
          fullName, 
          company 
        },
        {
          onSuccess: () => {
            setMode('signin');
            setAccessKey('');
            setConfirmAccessKey('');
          },
        },
      );
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 w-full max-w-md px-6 py-12"
    >
      {/* 🔐 HEADER */}
      <div className="flex flex-col items-center text-center mb-8">
        <motion.div
          key={mode}
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-14 h-14 rounded-full bg-[#12141A] border border-[#2A2F3A] flex items-center justify-center mb-6 shadow-2xl shadow-gold-400/10"
        >
          {mode === 'signin' ? (
            <ShieldCheck className="w-7 h-7 text-[#C6A85E]" />
          ) : (
            <UserPlus className="w-7 h-7 text-[#C6A85E]" />
          )}
        </motion.div>
        <motion.h1
          key={`${mode}-title`}
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-3xl font-medium tracking-tight text-[#EDEDED] mb-2"
        >
          {mode === 'signin' ? 'Secure Access Portal' : 'Initialize New Node'}
        </motion.h1>
        <motion.p
          key={`${mode}-desc`}
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-sm text-[#9AA0A6] max-w-xs leading-relaxed"
        >
          {mode === 'signin' 
            ? 'Multi-layer authentication required to initialize session'
            : 'Register your operator credentials to join the security mesh'}
        </motion.p>
      </div>

      {/* 🧭 AUTH MODE TOGGLE */}
      <div className="flex p-1 bg-[#12141A] border border-[#2A2F3A] rounded-xl mb-8">
        <button
          onClick={() => setMode('signin')}
          className={`flex-1 py-2 text-[10px] uppercase tracking-widest font-bold rounded-lg transition-all duration-200 ${
            mode === 'signin' ? 'bg-[#C6A85E] text-[#0A0A0A]' : 'text-[#9AA0A6] hover:text-[#EDEDED]'
          }`}
        >
          Sign In
        </button>
        <button
          onClick={() => setMode('signup')}
          className={`flex-1 py-2 text-[10px] uppercase tracking-widest font-bold rounded-lg transition-all duration-200 ${
            mode === 'signup' ? 'bg-[#C6A85E] text-[#0A0A0A]' : 'text-[#9AA0A6] hover:text-[#EDEDED]'
          }`}
        >
          Sign Up
        </button>
      </div>

      {/* Form Container */}
      <div className="bg-[#12141A]/60 backdrop-blur-xl border border-[#2A2F3A] rounded-2xl p-8 shadow-2xl">
        {activeMutation.isError && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="mb-6 rounded-lg border border-red-900/50 bg-red-950/20 px-4 py-3 text-xs text-red-400 overflow-hidden"
          >
            {mode === 'signin' ? 'Authentication' : 'Registration'} failure: {activeMutation.error.message}
          </motion.div>
        )}

        {registerMutation.isSuccess && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="mb-6 rounded-lg border border-[#3FAF7A]/40 bg-[#3FAF7A]/10 px-4 py-3 text-xs text-[#3FAF7A] space-y-2 overflow-hidden"
          >
            <p>{registerMutation.data.message}</p>
            {registerMutation.data.verifyLink && (
              <a
                href={registerMutation.data.verifyLink}
                className="inline-block underline font-semibold text-[#C6A85E] hover:text-[#D4BF7A]"
              >
                Verify Email Now (Dev)
              </a>
            )}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <AnimatePresence mode="popLayout">
            {mode === 'signup' && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5"
              >
                <div className="space-y-2 group">
                  <Label htmlFor="full-name" className="text-[10px] uppercase tracking-widest font-bold text-[#9AA0A6] ml-1">
                    Full Name
                  </Label>
                  <div className="relative">
                    <Input
                      id="full-name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="h-12 bg-[#0A0A0A]/50 border-[#2A2F3A] text-[#EDEDED] transition-all duration-300 focus:ring-1 focus:ring-[#C6A85E]/40 focus:border-[#C6A85E]/50"
                      required
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20 group-focus-within:opacity-50 transition-opacity">
                      <User className="w-4 h-4 text-[#C6A85E]" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2 group">
                  <Label htmlFor="company" className="text-[10px] uppercase tracking-widest font-bold text-[#9AA0A6] ml-1">
                    Organization
                  </Label>
                  <div className="relative">
                    <Input
                      id="company"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="h-12 bg-[#0A0A0A]/50 border-[#2A2F3A] text-[#EDEDED] transition-all duration-300 focus:ring-1 focus:ring-[#C6A85E]/40 focus:border-[#C6A85E]/50"
                      required
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20 group-focus-within:opacity-50 transition-opacity">
                      <Building2 className="w-4 h-4 text-[#C6A85E]" />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2 group">
            <Label htmlFor="operator-id" className="text-[10px] uppercase tracking-widest font-bold text-[#9AA0A6] ml-1">
              Operator ID
            </Label>
            <div className="relative">
              <Input
                id="operator-id"
                type="email"
                value={operatorId}
                onChange={(e) => setOperatorId(e.target.value)}
                className="h-12 bg-[#0A0A0A]/50 border-[#2A2F3A] text-[#EDEDED] transition-all duration-300 focus:ring-1 focus:ring-[#C6A85E]/40 focus:border-[#C6A85E]/50"
                required
                disabled={activeMutation.isPending}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20 group-focus-within:opacity-50 transition-opacity">
                <Activity className="w-4 h-4 text-[#C6A85E]" />
              </div>
            </div>
          </div>

          <div className="space-y-2 group">
            <Label htmlFor="access-key" className="text-[10px] uppercase tracking-widest font-bold text-[#9AA0A6] ml-1">
              Access Key
            </Label>
            <div className="relative">
              <Input
                id="access-key"
                type="password"
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                className="h-12 bg-[#0A0A0A]/50 border-[#2A2F3A] text-[#EDEDED] transition-all duration-300 focus:ring-1 focus:ring-[#C6A85E]/40 focus:border-[#C6A85E]/50"
                required
                disabled={activeMutation.isPending}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20 group-focus-within:opacity-50 transition-opacity">
                <Lock className="w-4 h-4 text-[#C6A85E]" />
              </div>
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {mode === 'signup' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2 group overflow-hidden"
              >
                <Label htmlFor="confirm-access-key" className="text-[10px] uppercase tracking-widest font-bold text-[#9AA0A6] ml-1">
                  Confirm Access Key
                </Label>
                <div className="relative">
                  <Input
                    id="confirm-access-key"
                    type="password"
                    value={confirmAccessKey}
                    onChange={(e) => setConfirmAccessKey(e.target.value)}
                    className="h-12 bg-[#0A0A0A]/50 border-[#2A2F3A] text-[#EDEDED] transition-all duration-300 focus:ring-1 focus:ring-[#C6A85E]/40 focus:border-[#C6A85E]/50"
                    required
                    disabled={activeMutation.isPending}
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20 group-focus-within:opacity-50 transition-opacity">
                    <ShieldCheck className="w-4 h-4 text-[#C6A85E]" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} className="pt-2">
            <Button
              type="submit"
              disabled={activeMutation.isPending}
              className="w-full h-12 bg-[#C6A85E] hover:bg-[#D4BF7A] text-[#0A0A0A] font-bold text-xs uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(198,168,94,0.15)] transition-all duration-200 relative overflow-hidden group border-none"
            >
              {activeMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0A0A0A]" />
                  Processing...
                </div>
              ) : (
                <span className="relative z-10">
                  {mode === 'signin' ? 'Authenticate Node' : 'Initialize New Node'}
                </span>
              )}
              <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500" />
            </Button>
          </motion.div>
        </form>

        {/* 🛡️ SECURITY FEEDBACK */}
        <div className="mt-8 pt-6 border-t border-[#2A2F3A]/50">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest font-bold text-[#9AA0A6]/60">
              <span>System Status</span>
              <span className={activeMutation.isPending ? 'text-[#C6A85E] animate-pulse' : ''}>
                {activeMutation.isPending ? 'Processing' : 'Standby'}
              </span>
            </div>
            <div className="h-4 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={activeMutation.isPending ? STATUS_MESSAGES[mode][statusIndex] : 'Idle'}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  className="text-[11px] font-mono text-[#EDEDED]/60 flex items-center gap-2"
                >
                  {activeMutation.isPending ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C6A85E] animate-ping" />
                      {STATUS_MESSAGES[mode][statusIndex]}
                    </>
                  ) : (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#9AA0A6]/40" />
                      Awaiting operator identity...
                    </>
                  )}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Footer info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-8 flex items-center justify-center gap-6 text-[9px] uppercase tracking-[0.2em] font-bold text-[#9AA0A6]/40"
      >
        <div className="flex items-center gap-1.5">
          <Cpu className="w-3 h-3" />
          Node: RN-HQ-01
        </div>
        <div className="flex items-center gap-1.5">
          <Globe className="w-3 h-3" />
          Mesh: Global
        </div>
        <div className="flex items-center gap-1.5">
          <Activity className="w-3 h-3" />
          Encryption: AES-4096
        </div>
      </motion.div>
      {/* 🔐 REDIRECT OVERLAY */}
      <AnimatePresence>
        {redirecting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0A0A0A]/90 backdrop-blur-2xl"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-[#C6A85E]/20 blur-[100px] rounded-full animate-pulse" />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="w-24 h-24 rounded-full border-t-2 border-r-2 border-[#C6A85E] shadow-[0_0_40px_rgba(198,168,94,0.1)] mb-8"
              />
              <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-[#C6A85E] animate-spin" />
            </div>
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xl font-medium tracking-tight text-[#EDEDED] mb-2"
            >
              Signing you in...
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xs text-[#9AA0A6] uppercase tracking-widest font-bold"
            >
              {STATUS_MESSAGES.signin[statusIndex]}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function AuthPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#0A0A0A] overflow-hidden font-sans text-[#EDEDED]">
      {/* 🌌 BACKGROUND ENHANCEMENT */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none cyber-grid" />

      {/* Moving noise layer */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.02]">
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <filter id="noiseFilter">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noiseFilter)" />
        </svg>
      </div>

      {/* Radial gold glow behind form */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#C6A85E]/5 blur-[120px] rounded-full z-0 pointer-events-none" />

      <Suspense fallback={<div className="text-white">Initializing mesh...</div>}>
         <AuthForm />
      </Suspense>
    </div>
  );
}
