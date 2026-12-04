import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client';
import { CampaignSidebar } from './components/CampaignSidebar';
import { CampaignWorkspace } from './components/CampaignWorkspace';
import type {
  CampaignDetail,
  CampaignSummary,
  CreateCampaignInput,
  CreateDeliverableInput,
  UpdateDeliverableInput,
} from './types';

export function App() {
  const [campaigns, setCampaigns] = useState<CampaignSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedCampaign, setSelectedCampaign] =
    useState<CampaignDetail | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCampaignDetail = useCallback(async (id: string) => {
    setLoadingDetail(true);
    try {
      const detail = await api.getCampaign(id);
      setSelectedCampaign(detail);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load campaign details'
      );
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  const refreshAll = useCallback(
    async (preferredId?: string | null) => {
      setError(null);
      try {
        const list = await api.listCampaigns();
        setCampaigns(list);

        const targetId =
          preferredId && list.some((c) => c.id === preferredId)
            ? preferredId
            : list[0]?.id ?? null;

        setSelectedId(targetId);
        if (targetId) {
          await loadCampaignDetail(targetId);
        } else {
          setSelectedCampaign(null);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load campaigns'
        );
      } finally {
        setLoadingList(false);
      }
    },
    [loadCampaignDetail]
  );

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  async function handleSelectCampaign(id: string) {
    setError(null);
    setSelectedId(id);
    await loadCampaignDetail(id);
  }

  async function handleCreateCampaign(input: CreateCampaignInput) {
    setError(null);
    try {
      const created = await api.createCampaign(input);
      await refreshAll(created.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create campaign'
      );
    }
  }

  async function handleDeleteCampaign(id: string) {
    setError(null);
    try {
      await api.deleteCampaign(id);
      const nextPreferred = selectedId === id ? null : selectedId;
      await refreshAll(nextPreferred);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete campaign'
      );
    }
  }

  async function handleAddDeliverable(
    campaignId: string,
    input: CreateDeliverableInput
  ) {
    setError(null);
    try {
      await api.createDeliverable(campaignId, input);
      await refreshAll(campaignId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to add deliverable'
      );
    }
  }

  async function handleUpdateDeliverable(
    deliverableId: string,
    input: UpdateDeliverableInput
  ) {
    setError(null);
    try {
      await api.updateDeliverable(deliverableId, input);
      await refreshAll(selectedId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update deliverable'
      );
    }
  }

  async function handleDeleteDeliverable(deliverableId: string) {
    setError(null);
    try {
      await api.deleteDeliverable(deliverableId);
      await refreshAll(selectedId);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete deliverable'
      );
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <span className="topbar-title">Creator Campaign Tracker</span>
          <span className="topbar-subtitle">
            Campaign budgets, deliverables & ASCI disclosure checks
          </span>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)}>
            Dismiss
          </button>
        </div>
      )}

      {loadingList ? (
        <div className="card">Loading workspace...</div>
      ) : (
        <main className="layout">
          <CampaignSidebar
            campaigns={campaigns}
            selectedId={selectedId}
            onSelect={(id) => void handleSelectCampaign(id)}
            onCreate={handleCreateCampaign}
            onDelete={handleDeleteCampaign}
          />
          <CampaignWorkspace
            campaign={selectedCampaign}
            loading={loadingDetail}
            onAddDeliverable={handleAddDeliverable}
            onUpdateDeliverable={handleUpdateDeliverable}
            onDeleteDeliverable={handleDeleteDeliverable}
          />
        </main>
      )}
    </div>
  );
}
