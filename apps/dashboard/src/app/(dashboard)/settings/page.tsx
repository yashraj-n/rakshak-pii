"use client";

import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { X, Plus, Bell, Sliders } from "lucide-react";

export default function SettingsPage() {
  const [alertEmails, setAlertEmails] = useState<string[]>([
    "admin@cipathon.io",
    "security@acme.com",
  ]);
  const [newEmail, setNewEmail] = useState("");
  const [enterpriseName, setEnterpriseName] = useState("Acme Corporation");
  const [sensitivity, setSensitivity] = useState("medium");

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

  return (
    <div className="px-8 py-6 space-y-6 max-w-4xl w-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure alerts, sensitivity, and enterprise preferences
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="alerts" className="w-full">
        <TabsList className="bg-muted/30 border border-border">
          <TabsTrigger
            value="alerts"
            className="gap-2 data-[state=active]:bg-brand-500/15 data-[state=active]:text-brand-400"
          >
            <Bell className="w-4 h-4" />
            Alerts
          </TabsTrigger>
          <TabsTrigger
            value="general"
            className="gap-2 data-[state=active]:bg-brand-500/15 data-[state=active]:text-brand-400"
          >
            <Sliders className="w-4 h-4" />
            General
          </TabsTrigger>
        </TabsList>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="mt-6 space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-foreground mb-1">
                Alert Email Addresses
              </h3>
              <p className="text-sm text-muted-foreground">
                Receive notifications when high-risk PII events are detected
              </p>
            </div>

            {/* Email chips */}
            <div className="flex flex-wrap gap-2">
              {alertEmails.map((email) => (
                <Badge
                  key={email}
                  variant="secondary"
                  className="bg-muted/50 text-foreground pl-3 pr-1.5 py-1.5 gap-1.5 text-sm"
                >
                  {email}
                  <button
                    onClick={() => handleRemoveEmail(email)}
                    className="ml-1 hover:bg-destructive/20 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3 text-muted-foreground hover:text-destructive" />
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
                className="flex-1 bg-muted/30 border-border"
              />
              <Button
                onClick={handleAddEmail}
                variant="secondary"
                className="gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add Email
              </Button>
            </div>

            <div className="pt-2">
              <Button className="bg-brand-600 hover:bg-brand-500 text-white">
                Save Changes
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* General Tab */}
        <TabsContent value="general" className="mt-6 space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            {/* Enterprise Name */}
            <div className="space-y-2">
              <Label
                htmlFor="enterprise-name"
                className="text-sm font-medium text-foreground"
              >
                Enterprise Name
              </Label>
              <Input
                id="enterprise-name"
                value={enterpriseName}
                onChange={(e) => setEnterpriseName(e.target.value)}
                className="max-w-sm bg-muted/30 border-border"
              />
            </div>

            {/* Redaction Sensitivity */}
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">
                Redaction Sensitivity
              </Label>
              <p className="text-sm text-muted-foreground -mt-1">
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
                    label: (
                      <span className="flex items-center justify-center gap-2">
                        <span className="material-symbols-outlined text-[18px]">gpp_good</span>
                        Conservative (Low)
                      </span>
                    ),
                    desc: "Flags only highly obvious PII markers (e.g. standard SSN formats). Minimal false positives.",
                    activeClass: "border-blue-500 bg-blue-500/10",
                    hoverClass: "hover:border-blue-500/50 hover:bg-blue-500/5",
                    textClass: "text-blue-500",
                  },
                  {
                    value: "medium",
                    label: (
                      <span className="flex items-center justify-center gap-2">
                        <span className="material-symbols-outlined text-[18px]">gpp_maybe</span>
                        Balanced (Medium)
                      </span>
                    ),
                    desc: "Standard detection. Analyzes contextual clues to catch typical data leakage attempts.",
                    activeClass: "border-orange-500 bg-orange-500/10",
                    hoverClass: "hover:border-orange-500/50 hover:bg-orange-500/5",
                    textClass: "text-orange-500",
                  },
                  {
                    value: "high",
                    label: (
                      <span className="flex items-center justify-center gap-2">
                        <span className="material-symbols-outlined text-[18px]">gpp_bad</span>
                        Aggressive (High)
                      </span>
                    ),
                    desc: "Deep inspection. Flags edge cases, near-matches, and obfuscated text. Highest false positive rate.",
                    activeClass: "border-red-500 bg-red-500/10",
                    hoverClass: "hover:border-red-500/50 hover:bg-red-500/5",
                    textClass: "text-red-500",
                  },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`group flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border cursor-pointer transition-all duration-300 ${
                      sensitivity === option.value
                        ? option.activeClass
                        : `border-border ${option.hoverClass}`
                    }`}
                  >
                    <RadioGroupItem value={option.value} className="sr-only" />
                    <span
                      className={`text-sm font-semibold transition-colors ${
                        sensitivity === option.value
                          ? option.textClass
                          : `text-foreground group-${option.hoverClass.split(' ')[0]}` // Matches the border hover color
                      }`}
                    >
                      {option.label}
                    </span>
                    <span className="text-[10px] text-muted-foreground text-center">
                      {option.desc}
                    </span>
                  </label>
                ))}
              </RadioGroup>
            </div>

            <div className="pt-2">
              <Button className="bg-brand-600 hover:bg-brand-500 text-white">
                Save Changes
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
