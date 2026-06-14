export type Channel = "ussd" | "whatsapp" | "voice";
export type AccessMode = "standard" | "blind" | "deaf" | "motor" | "elderly" | "literacy";

export interface Bank {
  id: string;
  name: string;
  bank: string;
  balance: number;
  tint: string;
}

export interface ChannelOption {
  id: Channel;
  label: string;
  desc: string;
  accent: string;
}

export interface AccessOption {
  id: AccessMode;
  label: string;
  desc: string;
}

export interface FeatureCard {
  title: string;
  description: string;
}

export interface StatBlock {
  value: string;
  label: string;
}
