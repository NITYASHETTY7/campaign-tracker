export const PLATFORMS = ['Instagram', 'YouTube', 'X', 'LinkedIn'] as const;
export type Platform = (typeof PLATFORMS)[number];

export const DELIVERABLE_STATUSES = [
  'Briefed',
  'Draft',
  'Approved',
  'Published',
] as const;
export type DeliverableStatus = (typeof DELIVERABLE_STATUSES)[number];

export interface CampaignSummary {
  id: string;
  name: string;
  brand: string;
  budget: number;
  created_at: string;
  deliverable_count: number;
  total_committed: number;
  remaining_budget: number;
}

export interface Deliverable {
  id: string;
  campaign_id: string;
  creator_handle: string;
  platform: Platform;
  status: DeliverableStatus;
  fee: number;
  disclosure_verified: boolean;
  due_date: string | null;
  created_at: string;
}

export interface CampaignDetail extends CampaignSummary {
  deliverables: Deliverable[];
}

export interface CreateCampaignInput {
  name: string;
  brand: string;
  budget: number;
}

export interface CreateDeliverableInput {
  creator_handle: string;
  platform: Platform;
  status: DeliverableStatus;
  fee: number;
  disclosure_verified: boolean;
  due_date: string | null;
}

export type UpdateDeliverableInput = Partial<CreateDeliverableInput>;
