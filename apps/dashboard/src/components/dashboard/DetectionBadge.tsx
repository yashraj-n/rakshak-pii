import React from 'react';
import { ShieldCheck, Fingerprint, Code, CreditCard } from 'lucide-react';

export type BadgeCategory = 'PII' | 'CODE' | 'FINANCIAL' | 'SAFE';

export function categorizeDetection(detectionType: string): BadgeCategory {
  const dt = detectionType.toUpperCase();
  if (dt.includes('API_KEY') || dt.includes('JWT') || dt.includes('SECRET') || dt.includes('CODE')) return 'CODE';
  if (dt.includes('CREDIT') || dt.includes('BANK') || dt.includes('CARD') || dt.includes('FINANCIAL')) return 'FINANCIAL';
  if (dt === 'SAFE' || !dt) return 'SAFE';
  return 'PII'; // Default catch-all for PAN_CARD, AADHAAR, PHONE, EMAIL, etc.
}

interface DetectionBadgeProps {
  type: string;
}

export function DetectionBadge({ type }: DetectionBadgeProps) {
  const category = categorizeDetection(type);

  // Default props for fallback/SAFE
  let config = {
    color: '#3FBF7F',
    border: 'rgba(63, 191, 127, 0.4)',
    shadow: 'rgba(63, 191, 127, 0.25)',
    hoverBorder: 'rgba(63, 191, 127, 0.8)',
    icon: ShieldCheck,
    label: type || 'SAFE',
  };

  if (category === 'PII') {
    config = {
      color: '#C6A85A', // Gold
      border: 'rgba(198, 168, 90, 0.4)',
      shadow: 'rgba(198, 168, 90, 0.25)',
      hoverBorder: 'rgba(198, 168, 90, 0.8)',
      icon: Fingerprint,
      label: type,
    };
  } else if (category === 'CODE') {
    config = {
      color: '#9AA0A6', // Blue-grey subtle
      border: 'rgba(154, 160, 166, 0.4)',
      shadow: 'rgba(154, 160, 166, 0.25)',
      hoverBorder: 'rgba(154, 160, 166, 0.8)',
      icon: Code,
      label: type,
    };
  } else if (category === 'FINANCIAL') {
    config = {
      color: '#B23A3A', // Muted Red
      border: 'rgba(178, 58, 58, 0.4)',
      shadow: 'rgba(178, 58, 58, 0.25)',
      hoverBorder: 'rgba(178, 58, 58, 0.8)',
      icon: CreditCard,
      label: type,
    };
  }

  const Icon = config.icon;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest rounded transition-all duration-[120ms] ease-out hover:scale-[1.02] cursor-default"
      style={{
        color: config.color,
        background: 'transparent',
        border: `1px solid ${config.border}`,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = `0 0 12px ${config.shadow}`;
        e.currentTarget.style.borderColor = config.hoverBorder;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.borderColor = config.border;
      }}
    >
      <Icon className="w-3 h-3" strokeWidth={2.5} />
      {config.label.replace(/_/g, ' ')}
    </span>
  );
}
