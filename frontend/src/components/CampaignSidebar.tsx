import { useState, type FormEvent } from 'react';
import type { CampaignSummary, CreateCampaignInput } from '../types';
import { formatCurrency } from '../utils/format';

interface CampaignSidebarProps {
  campaigns: CampaignSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreate: (input: CreateCampaignInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function CampaignSidebar({
  campaigns,
  selectedId,
  onSelect,
  onCreate,
  onDelete,
}: CampaignSidebarProps) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [budget, setBudget] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !brand.trim()) return;

    setSubmitting(true);
    try {
      await onCreate({
        name: name.trim(),
        brand: brand.trim(),
        budget: Number(budget) || 0,
      });
      setName('');
      setBrand('');
      setBudget('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <aside className="sidebar">
      <form className="card form-stack" onSubmit={handleSubmit}>
        <h2>New Campaign</h2>
        <input
          type="text"
          placeholder="Campaign name (e.g. Festive Drop)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Brand (e.g. GlowCo)"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          required
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Budget (INR)"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Creating...' : 'Create Campaign'}
        </button>
      </form>

      <div className="card">
        <div className="section-header">
          <h2>Campaigns</h2>
          <span className="pill">{campaigns.length}</span>
        </div>

        {campaigns.length === 0 ? (
          <p className="muted">No campaigns yet. Create one above.</p>
        ) : (
          <ul className="campaign-list">
            {campaigns.map((campaign) => {
              const isSelected = campaign.id === selectedId;
              const isOverBudget = campaign.remaining_budget < 0;

              return (
                <li
                  key={campaign.id}
                  className={`campaign-item ${isSelected ? 'selected' : ''}`}
                >
                  <button
                    type="button"
                    className="campaign-select-btn"
                    onClick={() => onSelect(campaign.id)}
                  >
                    <div className="campaign-title">{campaign.name}</div>
                    <div className="campaign-meta">
                      <span>{campaign.brand}</span>
                      <span>{campaign.deliverable_count} deliverables</span>
                    </div>
                    <div
                      className={`campaign-budget ${
                        isOverBudget ? 'over-budget' : ''
                      }`}
                    >
                      {formatCurrency(campaign.total_committed)} /{' '}
                      {formatCurrency(campaign.budget)}
                    </div>
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    title="Delete campaign"
                    onClick={() => void onDelete(campaign.id)}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
