
export enum View {
  DASHBOARD = 'DASHBOARD',
  CUSTOMERS = 'CUSTOMERS',
  MIKROTIK = 'MIKROTIK',
  BILLING = 'BILLING',
  AI_INSIGHTS = 'AI_INSIGHTS',
  CUSTOMER_PORTAL = 'CUSTOMER_PORTAL'
}

export type Role = 'ADMIN' | 'CUSTOMER';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  plan: '5 Mbps' | '10 Mbps' | '20 Mbps' | 'Corporate';
  status: 'Active' | 'Suspended' | 'Pending';
  due: number;
  area: string;
  dataUsed: number;
  dataLimit: number;
}

export interface NetworkNode {
  id: string;
  identity: string;
  ip: string;
  cpu: number;
  uptime: string;
  activeUsers: number;
  status: 'Connected' | 'Disconnected';
}

export interface InsightReport {
  summary: string;
  recommendations: string[];
  anomaliesDetected: number;
  projectedGrowth: string;
}

export interface MikrotikStatus {
  id: string;
  identity: string;
  ip: string;
  cpu: number;
  uptime: string;
  activeUsers: number;
  status: 'Connected' | 'Disconnected';
  currentConfig?: string;
}

export interface Transaction {
  id: string;
  customerName: string;
  amount: number;
  method: 'bKash' | 'Cash';
  trxId?: string;
  date: string;
}
