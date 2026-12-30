"use client";

import React, { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Bell, Sliders, Loader2, Check } from "lucide-react";
import { useSettingsQuery, useUpdateSettingsMutation, useTriggerManualDigestMutation } from "@/lib/settings/hooks";
import { useIsMounted } from "@/lib/use-is-mounted";
import type { RedactionSensitivity, DigestFrequency } from "@/lib/settings/types";

/* ── Map DB values ↔ radio values ── */
const DB_TO_RADIO: Record<RedactionSensitivity, string> = {
  conservative: "low",
  balanced: "medium",
  aggressive: "high",
};
const RADIO_TO_DB: Record<string, RedactionSensitivity> = {
  low: "conservative",
  medium: "balanced",
  high: "aggressive",
};

import { ScrollReveal } from "@/components/21st/scroll-reveal";
import { TypingAnimation } from "@/components/21st/typing-animation";
import { motion } from "framer-motion";

export default function SettingsPage() {
  /* ── Hydration guard ── */
  const mounted = useIsMounted();

  /* ── Server state ── */
  const settingsQuery = useSettingsQuery();
  const mutation = useUpdateSettingsMutation();
  const triggerMutation = useTriggerManualDigestMutation();

  /* ── Local draft overrides (falls back to server data) ── */
  const [draftEmails, setDraftEmails] = useState<string[] | null>(null);
  const [newEmail, setNewEmail] = useState("");
  const [draftSensitivity, setDraftSensitivity] = useState<string | null>(null);
  const [draftDigestFrequency, setDraftDigestFrequency] = useState<DigestFrequency | null>(null);
  const [alertsSaved, setAlertsSaved] = useState(false);
  const [generalSaved, setGeneralSaved] = useState(false);

  const alertEmails = draftEmails ?? settingsQuery.data?.reportEmails ?? [];
  const sensitivity =
    draftSensitivity ??
    (settingsQuery.data ? (DB_TO_RADIO[settingsQuery.data.redactionSensitivity] ?? "medium") : "medium");
  const digestFrequency = draftDigestFrequency ?? settingsQuery.data?.digestFrequency ?? "none";

  const { isSuccess: isTriggerSuccess, reset: resetTrigger } = triggerMutation;

  /* Reset manual trigger success state after a delay */
  useEffect(() => {
    if (isTriggerSuccess) {
      const timer = setTimeout(() => {
        resetTrigger();
      }, 5000); // 5 seconds is standard for UI resets
      return () => clearTimeout(timer);
    }
  }, [isTriggerSuccess, resetTrigger]);

  /* ── Handlers ── */
  const handleAddEmail = () => {
    const email = newEmail.trim();
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !alertEmails.includes(email)) {
      setDraftEmails([...alertEmails, email]);
      setNewEmail("");
    }
  };

  const handleRemoveEmail = (email: string) => {
    setDraftEmails(alertEmails.filter((e) => e !== email));
  };

  const saveAlerts = () => {
    setAlertsSaved(false);
    mutation.mutate(
      { reportEmails: alertEmails, digestFrequency },
      {
        onSuccess: () => {
          setAlertsSaved(true);
          setTimeout(() => setAlertsSaved(false), 2500);
        },
      },
    );
  };

  const saveGeneral = () => {
    setGeneralSaved(false);
    mutation.mutate(
      { redactionSensitivity: RADIO_TO_DB[sensitivity] },
      {
        onSuccess: () => {
          setGeneralSaved(true);
          setTimeout(() => setGeneralSaved(false), 2500);
        },
      },
    );
  };

  const handleSendNow = () => {
    // 1. Save all pending alert settings first
    mutation.mutate(
      { reportEmails: alertEmails, digestFrequency },
      {
        onSuccess: () => {
          // 2. Only after saving successfully, trigger the digest send
          triggerMutation.mutate();
        },
      }
    );
  };

  return (
    <div className="px-8 py-6 space-y-8 max-w-5xl mx-auto w-full">
      {/* Header */}
      <ScrollReveal>
        <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-2">
          <div>
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: "#EDEDED" }}>
              <TypingAnimation text="Settings & Preferences" speed={40} cursor={false} />
            </h1>
            <p className="text-sm mt-2" style={{ color: "#9AA0A6" }}>
              Configure alerts, enterprise mesh sensitivity, and intelligence parameters.
            </p>
          </div>
        </div>
      </ScrollReveal>

      {!mounted || settingsQuery.isLoading ? (
        <div className="flex items-center gap-2 text-sm" style={{ color: "#9AA0A6" }}>
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading settings parameters…
        </div>
      ) : settingsQuery.isError ? (
        <div className="text-sm" style={{ color: "#E05252" }}>
          {settingsQuery.error.message}
        </div>
      ) : (
          <Tabs defaultValue="alerts" className="w-full">
            <TabsList
              className="border p-1 gap-2 mb-8 bg-[#12141A] rounded-xl h-auto"
              style={{ borderColor: "rgba(42, 47, 58, 0.4)" }}
            >
              <TabsTrigger
                value="alerts"
                className="gap-2 py-3 px-6 rounded-lg font-medium transition-all data-[state=active]:bg-[#C6A85E]/10 data-[state=active]:text-[#C6A85E] text-[#9AA0A6]"
              >
                <Bell className="w-4 h-4" />
                Alerts & Notifications
              </TabsTrigger>
              <TabsTrigger
                value="general"
                className="gap-2 py-3 px-6 rounded-lg font-medium transition-all data-[state=active]:bg-[#C6A85E]/10 data-[state=active]:text-[#C6A85E] text-[#9AA0A6]"
              >
                <Sliders className="w-4 h-4" />
                Detection Engine
              </TabsTrigger>
            </TabsList>

            {/* ── Alerts Tab ── */}
            <TabsContent value="alerts" className="space-y-6 outline-none">
              <div
                className="rounded-[22px] p-8 space-y-8 bg-[#0F1115]"
                style={{ border: "1px solid rgba(42, 47, 58, 0.1)" }}
              >
                <div>
                  <h3 className="text-xl font-bold mb-2 tracking-tight flex items-center gap-2" style={{ color: "#EDEDED" }}>
                    Threat Broadcast Targets
                  </h3>
                  <p className="text-sm" style={{ color: "#9AA0A6" }}>
                    Assign priority personnel to receive real-time notifications when critical prompt injections or PII extractions occur.
                  </p>
                </div>

                <div className="flex flex-col gap-4">
                  {/* Email chips */}
                  <div className="flex flex-wrap gap-3 min-h-[48px] p-4 rounded-xl bg-[#0A0A0A] border border-[#2A2F3A]/40 shadow-inner">
                    {alertEmails.length === 0 && (
                      <span className="text-sm text-[#9AA0A6]/50 my-auto italic">No broadcast targets configured...</span>
                    )}
                    {alertEmails.map((email) => (
                      <motion.div
                        key={email}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        layout
                      >
                        <Badge
                          variant="secondary"
                          className="pl-4 pr-2 py-2 gap-2 text-sm font-medium rounded-lg"
                          style={{
                            background: "rgba(198, 168, 94, 0.05)",
                            color: "#EDEDED",
                            border: "1px solid rgba(198, 168, 94, 0.2)",
                          }}
                        >
                          {email}
                          <button
                            onClick={() => handleRemoveEmail(email)}
                            className="ml-1 rounded-md p-1 transition-colors duration-200 hover:bg-[#E05252]/20 hover:text-[#E05252] text-[#9AA0A6]"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </Badge>
                      </motion.div>
                    ))}
                  </div>

                  {/* Add email */}
                  <div className="flex gap-4 mt-2">
                    <Input
                      placeholder="aarav.sharma@rakshak-ai.in"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddEmail()}
                      className="flex-1 h-12 text-md gold-focus-ring"
                      style={{
                        background: "rgba(26, 29, 36, 0.5)",
                        borderColor: "rgba(42, 47, 58, 0.5)",
                        color: "#EDEDED",
                      }}
                    />
                    <Button
                      onClick={handleAddEmail}
                      variant="secondary"
                      className="gap-2 h-12 px-6 font-semibold transition-all hover:bg-[#C6A85E]/10"
                      style={{
                        background: "transparent",
                        border: "1px solid rgba(198, 168, 94, 0.4)",
                        color: "#C6A85E",
                      }}
                    >
                      <Plus className="w-4 h-4" />
                      Target
                    </Button>
                  </div>
                </div>

              </div>

              {/* ── Scheduled Alert Digest ── */}
              <div
                className="rounded-[22px] p-8 space-y-6 bg-[#0F1115] mt-6"
                style={{ border: "1px solid rgba(42, 47, 58, 0.1)" }}
              >
                <div>
                  <h3 className="text-xl font-bold mb-2 tracking-tight flex items-center gap-2" style={{ color: "#EDEDED" }}>
                    Scheduled Alert Digest
                  </h3>
                  <p className="text-sm" style={{ color: "#9AA0A6" }}>
                    Receive a periodic recap email summarizing all PII incidents — top offenders, severity breakdown, and detection stats for the chosen time window.
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  <Label className="text-sm font-medium whitespace-nowrap" style={{ color: "#EDEDED" }}>
                    Send digest every
                  </Label>
                  <select
                    value={digestFrequency}
                    onChange={(e) => setDraftDigestFrequency(e.target.value as DigestFrequency)}
                    className="h-12 px-4 rounded-xl text-sm font-medium outline-none transition-all duration-200 cursor-pointer gold-focus-ring min-w-[200px]"
                    style={{
                      background: "#0A0A0A",
                      border: "1px solid rgba(42, 47, 58, 0.5)",
                      color: "#EDEDED",
                    }}
                  >
                    <option value="none">Off — No digest</option>
                    <option value="1h">Every 1 Hour</option>
                    <option value="6h">Every 6 Hours</option>
                    <option value="1d">Every Day</option>
                    <option value="1w">Every Week</option>
                  </select>

                  <Button
                    onClick={handleSendNow}
                    disabled={triggerMutation.isPending || mutation.isPending || digestFrequency === "none"}
                    className="h-12 px-6 rounded-xl text-sm font-bold flex items-center gap-2 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                    style={{
                      background: triggerMutation.isSuccess ? "#3FAF7A" : "#E05252",
                      color: "#FFFFFF",
                      boxShadow: triggerMutation.isSuccess 
                        ? "0 4px 12px rgba(63, 175, 122, 0.2)" 
                        : "0 4px 12px rgba(224, 82, 82, 0.2)"
                    }}
                  >
                    {triggerMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : triggerMutation.isSuccess ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Bell className="w-4 h-4" />
                    )}
                    {triggerMutation.isPending ? "Sending..." : triggerMutation.isSuccess ? "Sent!" : "Send Now"}
                  </Button>
                </div>

                {triggerMutation.isError && (
                  <p className="text-xs font-medium" style={{ color: "#E05252" }}>
                    Error: {triggerMutation.error.message}
                  </p>
                )}

                {digestFrequency !== "none" && (
                  <div
                    className="flex items-start gap-3 p-4 rounded-xl text-sm"
                    style={{
                      background: "rgba(198, 168, 94, 0.05)",
                      border: "1px solid rgba(198, 168, 94, 0.15)",
                      color: "#9AA0A6",
                    }}
                  >
                    <Bell className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "#C6A85E" }} />
                    <span>
                      A recap of <strong style={{ color: "#EDEDED" }}>all incidents</strong> from the past{" "}
                      {digestFrequency === "1h" && "hour"}
                      {digestFrequency === "6h" && "6 hours"}
                      {digestFrequency === "1d" && "24 hours"}
                      {digestFrequency === "1w" && "7 days"}
                      {" "}will be sent to all broadcast targets above.
                    </span>
                  </div>
                )}
              </div>

              {/* Save button for entire Alerts tab */}
              {mutation.isError && (
                <div className="p-3 rounded-lg text-sm bg-[#E05252]/10 border border-[#E05252]/20 text-[#E05252]">
                  {mutation.error.message}
                </div>
              )}

              <div className="pt-4 flex items-center justify-end">
                <Button
                  onClick={saveAlerts}
                  disabled={mutation.isPending}
                  className="font-bold gap-2 h-12 px-8 min-w-[200px]"
                  style={{ background: "#C6A85E", color: "#0A0A0A" }}
                >
                  {mutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : alertsSaved ? (
                    <Check className="w-4 h-4" />
                  ) : null}
                  {alertsSaved ? "Saved" : "Save Changes"}
                </Button>
              </div>
            </TabsContent>

            {/* ── General Tab ── */}
            <TabsContent value="general" className="space-y-6 outline-none">
              <div
                className="rounded-[22px] p-8 space-y-8 bg-[#0F1115]"
                style={{ border: "1px solid rgba(42, 47, 58, 0.1)" }}
              >
                <div>
                  <h3 className="text-xl font-bold mb-2 tracking-tight flex items-center gap-2" style={{ color: "#EDEDED" }}>
                    Neural Redaction Filter
                  </h3>
                  <p className="text-sm max-w-2xl" style={{ color: "#9AA0A6" }}>
                    Tune the aggressiveness of the on-device AI model. Higher sensitivity prevents more hypothetical leaks but can increase false positives in ambiguous contexts.
                  </p>
                </div>

                <div className="pt-2">
                  <RadioGroup
                    value={sensitivity}
                    onValueChange={setDraftSensitivity}
                    className="grid grid-cols-1 md:grid-cols-3 gap-6"
                  >
                    {[
                      {
                        value: "low",
                        label: "Conservative",
                        icon: "gpp_good",
                        desc: "Flags verified high-confidence explicit PII structures.",
                        color: "#4A90E2",
                      },
                      {
                        value: "medium",
                        label: "Balanced",
                        icon: "gpp_maybe",
                        desc: "Analyzes semantic context. Recommended for production.",
                        color: "#E0B84C",
                      },
                      {
                        value: "high",
                        label: "Aggressive",
                        icon: "gpp_bad",
                        desc: "Flags obfuscated text, ciphered data, and edge cases.",
                        color: "#E05252",
                      },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className="group flex flex-col items-center gap-3 p-6 rounded-2xl cursor-pointer transition-all duration-300 relative overflow-hidden"
                        style={{
                          background: sensitivity === option.value ? `${option.color}0A` : "#0A0A0A",
                          border: `1px solid ${sensitivity === option.value
                            ? `${option.color}60`
                            : "rgba(42, 47, 58, 0.5)"
                            }`,
                          boxShadow: sensitivity === option.value ? `0 0 30px -10px ${option.color}40` : 'none',
                        }}
                      >
                        <RadioGroupItem value={option.value} className="sr-only" />
                        <span
                          className="relative z-10 flex flex-col items-center gap-3"
                        >
                          <div
                            className="w-12 h-12 rounded-full flex items-center justify-center transition-colors"
                            style={{
                              background: sensitivity === option.value ? `${option.color}15` : 'rgba(42, 47, 58, 0.4)',
                              color: sensitivity === option.value ? option.color : '#9AA0A6',
                            }}
                          >
                            <span className="material-symbols-outlined text-2xl">{option.icon}</span>
                          </div>
                          <span
                            className="text-base font-bold tracking-wide uppercase transition-colors"
                            style={{ color: sensitivity === option.value ? option.color : "#EDEDED" }}
                          >
                            {option.label}
                          </span>
                        </span>
                        <span className="relative z-10 text-xs text-center leading-relaxed mt-2" style={{ color: "#9AA0A6" }}>
                          {option.desc}
                        </span>
                      </label>
                    ))}
                  </RadioGroup>
                </div>

                {mutation.isError && (
                  <div className="p-3 rounded-lg text-sm bg-[#E05252]/10 border border-[#E05252]/20 text-[#E05252]">
                    {mutation.error.message}
                  </div>
                )}

                <div className="pt-6 border-t border-[#2A2F3A]/30 flex flex-col">
                  <Button
                    onClick={saveGeneral}
                    disabled={mutation.isPending}
                    className="font-bold gap-2 h-12 px-8 self-end min-w-[200px]"
                    style={{ background: "#C6A85E", color: "#0A0A0A" }}
                  >
                    {mutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : generalSaved ? (
                      <Check className="w-4 h-4" />
                    ) : null}
                    {generalSaved ? "Synchronized" : "Save Changes"}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
      )}
    </div>
  );
}

