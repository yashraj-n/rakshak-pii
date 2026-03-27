"use client";

import React, { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Bell, Sliders, Loader2, Check } from "lucide-react";
import { useSettingsQuery, useUpdateSettingsMutation } from "@/lib/settings/hooks";
import type { RedactionSensitivity } from "@/lib/settings/types";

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

export default function SettingsPage() {
  /* ── Server state ── */
  const settingsQuery = useSettingsQuery();
  const mutation = useUpdateSettingsMutation();

  /* ── Local form state ── */
  const [alertEmails, setAlertEmails] = useState<string[]>([]);
  const [newEmail, setNewEmail] = useState("");
  const [sensitivity, setSensitivity] = useState("medium");
  const [alertsSaved, setAlertsSaved] = useState(false);
  const [generalSaved, setGeneralSaved] = useState(false);

  /* Seed local state once server data arrives */
  useEffect(() => {
    if (settingsQuery.data) {
      setAlertEmails(settingsQuery.data.reportEmails);
      setSensitivity(DB_TO_RADIO[settingsQuery.data.redactionSensitivity] ?? "medium");
    }
  }, [settingsQuery.data]);

  /* ── Handlers ── */
  const handleAddEmail = () => {
    const email = newEmail.trim();
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !alertEmails.includes(email)) {
      setAlertEmails((prev) => [...prev, email]);
      setNewEmail("");
    }
  };

  const handleRemoveEmail = (email: string) => {
    setAlertEmails((prev) => prev.filter((e) => e !== email));
  };

  const saveAlerts = () => {
    setAlertsSaved(false);
    mutation.mutate(
      { reportEmails: alertEmails },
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

  return (
    <div className="px-8 py-6 space-y-6 max-w-4xl w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#EDEDED" }}>Settings</h1>
          <p className="text-sm mt-1" style={{ color: "#9AA0A6" }}>
            Configure alerts, sensitivity, and enterprise preferences
          </p>
        </div>
      </div>

      {settingsQuery.isLoading ? (
        <div className="flex items-center gap-2 text-sm" style={{ color: "#9AA0A6" }}>
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading settings…
        </div>
      ) : settingsQuery.isError ? (
        <div className="text-sm" style={{ color: "#E05252" }}>
          {settingsQuery.error.message}
        </div>
      ) : (
        <Tabs defaultValue="alerts" className="w-full">
          <TabsList
            className="border"
            style={{ background: "rgba(26, 29, 36, 0.5)", borderColor: "rgba(42, 47, 58, 0.3)" }}
          >
            <TabsTrigger
              value="alerts"
              className="gap-2 data-[state=active]:bg-[rgba(198,168,94,0.12)] data-[state=active]:text-[#C6A85E]"
            >
              <Bell className="w-4 h-4" />
              Alerts
            </TabsTrigger>
            <TabsTrigger
              value="general"
              className="gap-2 data-[state=active]:bg-[rgba(198,168,94,0.12)] data-[state=active]:text-[#C6A85E]"
            >
              <Sliders className="w-4 h-4" />
              General
            </TabsTrigger>
          </TabsList>

          {/* ── Alerts Tab ── */}
          <TabsContent value="alerts" className="mt-6 space-y-6">
            <div
              className="rounded-xl p-6 space-y-5"
              style={{ background: "#12141A", border: "1px solid rgba(42, 47, 58, 0.25)" }}
            >
              <div>
                <h3 className="text-base font-semibold mb-1" style={{ color: "#EDEDED" }}>
                  Alert Email Addresses
                </h3>
                <p className="text-sm" style={{ color: "#9AA0A6" }}>
                  Receive notifications when high-risk PII events are detected
                </p>
              </div>

              {/* Email chips */}
              <div className="flex flex-wrap gap-2">
                {alertEmails.map((email) => (
                  <Badge
                    key={email}
                    variant="secondary"
                    className="pl-3 pr-1.5 py-1.5 gap-1.5 text-sm"
                    style={{
                      background: "rgba(26, 29, 36, 0.8)",
                      color: "#EDEDED",
                      border: "1px solid rgba(42, 47, 58, 0.3)",
                    }}
                  >
                    {email}
                    <button
                      onClick={() => handleRemoveEmail(email)}
                      className="ml-1 rounded-full p-0.5 transition-colors duration-200 hover:bg-[rgba(224,82,82,0.15)]"
                    >
                      <X className="w-3 h-3" style={{ color: "#9AA0A6" }} />
                    </button>
                  </Badge>
                ))}
              </div>

              {/* Add email */}
              <div className="flex gap-2">
                <Input
                  placeholder="alert@company.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddEmail()}
                  className="flex-1 gold-focus-ring"
                  style={{
                    background: "rgba(26, 29, 36, 0.5)",
                    borderColor: "rgba(42, 47, 58, 0.3)",
                    color: "#EDEDED",
                  }}
                />
                <Button
                  onClick={handleAddEmail}
                  variant="secondary"
                  className="gap-1.5"
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(198, 168, 94, 0.4)",
                    color: "#C6A85E",
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Add Email
                </Button>
              </div>

              {mutation.isError && (
                <p className="text-sm" style={{ color: "#E05252" }}>
                  {mutation.error.message}
                </p>
              )}

              <div className="pt-2 flex items-center gap-3">
                <Button
                  onClick={saveAlerts}
                  disabled={mutation.isPending}
                  className="font-semibold gap-2"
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
            </div>
          </TabsContent>

          {/* ── General Tab ── */}
          <TabsContent value="general" className="mt-6 space-y-6">
            <div
              className="rounded-xl p-6 space-y-6"
              style={{ background: "#12141A", border: "1px solid rgba(42, 47, 58, 0.25)" }}
            >
              {/* Redaction Sensitivity */}
              <div className="space-y-3">
                <Label className="text-sm font-medium" style={{ color: "#EDEDED" }}>
                  Redaction Sensitivity
                </Label>
                <p className="text-sm -mt-1" style={{ color: "#9AA0A6" }}>
                  Higher sensitivity catches more potential PII but may produce
                  more false positives
                </p>
                <RadioGroup
                  value={sensitivity}
                  onValueChange={setSensitivity}
                  className="flex gap-4 pt-1"
                >
                  {[
                    {
                      value: "low",
                      label: "Conservative (Low)",
                      icon: "gpp_good",
                      desc: "Flags only highly obvious PII markers. Minimal false positives.",
                      color: "#4A90E2",
                    },
                    {
                      value: "medium",
                      label: "Balanced (Medium)",
                      icon: "gpp_maybe",
                      desc: "Standard detection. Analyzes contextual clues to catch typical leakage.",
                      color: "#E0B84C",
                    },
                    {
                      value: "high",
                      label: "Aggressive (High)",
                      icon: "gpp_bad",
                      desc: "Deep inspection. Flags edge cases and obfuscated text. Highest false positive rate.",
                      color: "#E05252",
                    },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className="group flex-1 flex flex-col items-center gap-2 p-4 rounded-xl cursor-pointer transition-all duration-300"
                      style={{
                        background: sensitivity === option.value ? `${option.color}10` : "transparent",
                        border: `1px solid ${
                          sensitivity === option.value
                            ? `${option.color}50`
                            : "rgba(42, 47, 58, 0.3)"
                        }`,
                      }}
                    >
                      <RadioGroupItem value={option.value} className="sr-only" />
                      <span
                        className="flex items-center justify-center gap-2 text-sm font-semibold transition-colors"
                        style={{
                          color: sensitivity === option.value ? option.color : "#EDEDED",
                        }}
                      >
                        <span className="material-symbols-outlined text-[18px]">{option.icon}</span>
                        {option.label}
                      </span>
                      <span className="text-[10px] text-center" style={{ color: "#9AA0A6" }}>
                        {option.desc}
                      </span>
                    </label>
                  ))}
                </RadioGroup>
              </div>

              {mutation.isError && (
                <p className="text-sm" style={{ color: "#E05252" }}>
                  {mutation.error.message}
                </p>
              )}

              <div className="pt-2 flex items-center gap-3">
                <Button
                  onClick={saveGeneral}
                  disabled={mutation.isPending}
                  className="font-semibold gap-2"
                  style={{ background: "#C6A85E", color: "#0A0A0A" }}
                >
                  {mutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : generalSaved ? (
                    <Check className="w-4 h-4" />
                  ) : null}
                  {generalSaved ? "Saved" : "Save Changes"}
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
