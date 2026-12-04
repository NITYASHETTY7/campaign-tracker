import type {
  CampaignDetail,
  CampaignSummary,
  CreateCampaignInput,
  CreateDeliverableInput,
  Deliverable,
  UpdateDeliverableInput,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const body = (await response.json().catch(() => ({}))) as {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(body.error ?? `Request failed (${response.status})`);
  }

  return body as T;
}

export const api = {
  async listCampaigns(): Promise<CampaignSummary[]> {
    const data = await request<{ campaigns: CampaignSummary[] }>(
      '/api/campaigns'
    );
    return data.campaigns;
  },

  async createCampaign(input: CreateCampaignInput): Promise<CampaignSummary> {
    const data = await request<{ campaign: CampaignSummary }>(
      '/api/campaigns',
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
    return data.campaign;
  },

  async getCampaign(id: string): Promise<CampaignDetail> {
    const data = await request<{ campaign: CampaignDetail }>(
      `/api/campaigns/${id}`
    );
    return data.campaign;
  },

  async deleteCampaign(id: string): Promise<void> {
    await request(`/api/campaigns/${id}`, { method: 'DELETE' });
  },

  async createDeliverable(
    campaignId: string,
    input: CreateDeliverableInput
  ): Promise<Deliverable> {
    const data = await request<{ deliverable: Deliverable }>(
      `/api/campaigns/${campaignId}/deliverables`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      }
    );
    return data.deliverable;
  },

  async updateDeliverable(
    id: string,
    input: UpdateDeliverableInput
  ): Promise<Deliverable> {
    const data = await request<{ deliverable: Deliverable }>(
      `/api/deliverables/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      }
    );
    return data.deliverable;
  },

  async deleteDeliverable(id: string): Promise<void> {
    await request(`/api/deliverables/${id}`, { method: 'DELETE' });
  },
};
