import { useMemo, useState, type FormEvent } from 'react';
import {
  DELIVERABLE_STATUSES,
  PLATFORMS,
  type CampaignDetail,
  type CreateDeliverableInput,
  type DeliverableStatus,
  type Platform,
  type UpdateDeliverableInput,
} from '../types';
import { formatCurrency } from '../utils/format';

interface CampaignWorkspaceProps {
  campaign: CampaignDetail | null;
  loading: boolean;
  onAddDeliverable: (
    campaignId: string,
    input: CreateDeliverableInput
  ) => Promise<void>;
  onUpdateDeliverable: (
    deliverableId: string,
    input: UpdateDeliverableInput
  ) => Promise<void>;
  onDeleteDeliverable: (deliverableId: string) => Promise<void>;
}

export function CampaignWorkspace({
  campaign,
  loading,
  onAddDeliverable,
  onUpdateDeliverable,
  onDeleteDeliverable,
}: CampaignWorkspaceProps) {
  const [creatorHandle, setCreatorHandle] = useState('');
  const [platform, setPlatform] = useState<Platform>('Instagram');
  const [status, setStatus] = useState<DeliverableStatus>('Briefed');
  const [fee, setFee] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [disclosureVerified, setDisclosureVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [statusFilter, setStatusFilter] = useState<'ALL' | DeliverableStatus>(
    'ALL'
  );
  const [platformFilter, setPlatformFilter] = useState<'ALL' | Platform>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDeliverables = useMemo(() => {
    if (!campaign) return [];
    const query = searchQuery.trim().toLowerCase();

    return campaign.deliverables.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (platformFilter !== 'ALL' && item.platform !== platformFilter)
        return false;
      if (query && !item.creator_handle.toLowerCase().includes(query))
        return false;
      return true;
    });
  }, [campaign, statusFilter, platformFilter, searchQuery]);

  if (loading && !campaign) {
    return (
      <section className="workspace card">
        <p className="muted">Loading campaign...</p>
      </section>
    );
  }

  if (!campaign) {
    return (
      <section className="workspace card empty-state">
        <h2>Select a campaign</h2>
        <p className="muted">
          Choose a campaign on the left or create a new one to manage creator
          deliverables and budgets.
        </p>
      </section>
    );
  }

  const budgetUsagePercent =
    campaign.budget > 0
      ? Math.min(100, Math.round((campaign.total_committed / campaign.budget) * 100))
      : campaign.total_committed > 0
        ? 100
        : 0;
  const isOverBudget = campaign.remaining_budget < 0;

  async function handleAddDeliverable(event: FormEvent) {
    event.preventDefault();
    if (!campaign || !creatorHandle.trim()) return;

    setSubmitting(true);
    try {
      await onAddDeliverable(campaign.id, {
        creator_handle: creatorHandle.trim(),
        platform,
        status,
        fee: Number(fee) || 0,
        disclosure_verified: disclosureVerified,
        due_date: dueDate || null,
      });
      setCreatorHandle('');
      setFee('');
      setDueDate('');
      setDisclosureVerified(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="workspace">
      <div className="card">
        <div className="workspace-header">
          <div>
            <span className="brand-label">{campaign.brand}</span>
            <h1>{campaign.name}</h1>
          </div>
          <div className="budget-stats">
            <div>
              <span className="stat-label">Budget</span>
              <strong>{formatCurrency(campaign.budget)}</strong>
            </div>
            <div>
              <span className="stat-label">Committed</span>
              <strong>{formatCurrency(campaign.total_committed)}</strong>
            </div>
            <div>
              <span className="stat-label">Remaining</span>
              <strong className={isOverBudget ? 'over-budget' : 'ok-budget'}>
                {formatCurrency(campaign.remaining_budget)}
              </strong>
            </div>
          </div>
        </div>

        <div className="progress-track" aria-label="Budget utilization">
          <div
            className={`progress-fill ${isOverBudget ? 'over' : ''}`}
            style={{ width: `${budgetUsagePercent}%` }}
          />
        </div>
      </div>

      <form className="card deliverable-form" onSubmit={handleAddDeliverable}>
        <h2>Add Deliverable</h2>
        <div className="form-grid">
          <input
            type="text"
            placeholder="@creator_handle"
            value={creatorHandle}
            onChange={(e) => setCreatorHandle(e.target.value)}
            required
          />
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as DeliverableStatus)}
          >
            {DELIVERABLE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Fee (INR)"
            value={fee}
            onChange={(e) => setFee(e.target.value)}
            required
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={disclosureVerified}
              onChange={(e) => setDisclosureVerified(e.target.checked)}
            />
            #ad Verified
          </label>
        </div>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add Deliverable'}
        </button>
      </form>

      <div className="card">
        <div className="toolbar">
          <h2>Deliverables ({filteredDeliverables.length})</h2>
          <div className="filters">
            <input
              type="search"
              placeholder="Search creator..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
              value={platformFilter}
              onChange={(e) =>
                setPlatformFilter(e.target.value as 'ALL' | Platform)
              }
            >
              <option value="ALL">All Platforms</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | DeliverableStatus)
              }
            >
              <option value="ALL">All Statuses</option>
              {DELIVERABLE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredDeliverables.length === 0 ? (
          <p className="muted">
            {campaign.deliverables.length === 0
              ? 'No deliverables added to this campaign yet.'
              : 'No deliverables match your current filters.'}
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Creator</th>
                  <th>Platform</th>
                  <th>Status</th>
                  <th>Fee</th>
                  <th>Due Date</th>
                  <th>ASCI #ad</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredDeliverables.map((item) => (
                  <tr key={item.id}>
                    <td className="mono">{item.creator_handle}</td>
                    <td>
                      <span className="badge">{item.platform}</span>
                    </td>
                    <td>
                      <select
                        className={`status-select status-${item.status.toLowerCase()}`}
                        value={item.status}
                        onChange={(e) =>
                          void onUpdateDeliverable(item.id, {
                            status: e.target.value as DeliverableStatus,
                          })
                        }
                      >
                        {DELIVERABLE_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{formatCurrency(item.fee)}</td>
                    <td>{item.due_date ?? '—'}</td>
                    <td>
                      <input
                        type="checkbox"
                        checked={item.disclosure_verified}
                        aria-label={`Toggle disclosure verified for ${item.creator_handle}`}
                        onChange={(e) =>
                          void onUpdateDeliverable(item.id, {
                            disclosure_verified: e.target.checked,
                          })
                        }
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-danger-text"
                        onClick={() => void onDeleteDeliverable(item.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
