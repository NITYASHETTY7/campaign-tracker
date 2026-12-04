import { Router } from 'express';
import { supabase } from '../config/supabase';
import {
  Campaign,
  CampaignDetail,
  CampaignSummary,
  Deliverable,
} from '../types/models';
import {
  asyncHandler,
  HttpError,
  parseInput,
  roundCurrency,
  throwIfSupabaseError,
} from '../utils/http';
import {
  createCampaignSchema,
  createDeliverableSchema,
  uuidParamSchema,
} from '../validation/schemas';

export const campaignsRouter = Router();

function buildSummary(
  campaign: Campaign,
  deliverables: Pick<Deliverable, 'fee'>[]
): CampaignSummary {
  const totalCommitted = roundCurrency(
    deliverables.reduce((sum, item) => sum + Number(item.fee), 0)
  );
  const budget = Number(campaign.budget);

  return {
    ...campaign,
    budget,
    deliverable_count: deliverables.length,
    total_committed: totalCommitted,
    remaining_budget: roundCurrency(budget - totalCommitted),
  };
}

// GET /api/campaigns - list all campaigns with budget/deliverable summaries
campaignsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const { data, error } = await supabase
      .from('campaigns')
      .select('*, deliverables(fee)')
      .order('created_at', { ascending: false });

    throwIfSupabaseError(error);

    type CampaignRow = Campaign & {
      deliverables: Pick<Deliverable, 'fee'>[] | null;
    };

    const summaries: CampaignSummary[] = ((data ?? []) as CampaignRow[]).map(
      ({ deliverables, ...campaign }) =>
        buildSummary(campaign, deliverables ?? [])
    );

    res.json({ campaigns: summaries });
  })
);

// POST /api/campaigns - create a new campaign
campaignsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const payload = parseInput(createCampaignSchema, req.body);

    const { data, error } = await supabase
      .from('campaigns')
      .insert(payload)
      .select()
      .single();

    throwIfSupabaseError(error);

    const summary = buildSummary(data as Campaign, []);
    res.status(201).json({ campaign: summary });
  })
);

// GET /api/campaigns/:id - get one campaign and its deliverables
campaignsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseInput(uuidParamSchema, req.params.id);

    const { data: campaignData, error: campaignError } = await supabase
      .from('campaigns')
      .select('*')
      .eq('id', id)
      .single();

    throwIfSupabaseError(campaignError, 'Campaign not found');

    const { data: deliverablesData, error: deliverablesError } = await supabase
      .from('deliverables')
      .select('*')
      .eq('campaign_id', id)
      .order('created_at', { ascending: false });

    throwIfSupabaseError(deliverablesError);

    const deliverables = ((deliverablesData ?? []) as Deliverable[]).map(
      (item) => ({
        ...item,
        fee: Number(item.fee),
      })
    );

    const detail: CampaignDetail = {
      ...buildSummary(campaignData as Campaign, deliverables),
      deliverables,
    };

    res.json({ campaign: detail });
  })
);

// DELETE /api/campaigns/:id - delete a campaign (cascades deliverables in DB)
campaignsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseInput(uuidParamSchema, req.params.id);

    const { data, error } = await supabase
      .from('campaigns')
      .delete()
      .eq('id', id)
      .select('id')
      .single();

    throwIfSupabaseError(error, 'Campaign not found');

    res.json({ deletedId: (data as { id: string }).id });
  })
);

// POST /api/campaigns/:id/deliverables - add a deliverable to a campaign
campaignsRouter.post(
  '/:id/deliverables',
  asyncHandler(async (req, res) => {
    const campaignId = parseInput(uuidParamSchema, req.params.id);
    const payload = parseInput(createDeliverableSchema, req.body);

    const { data: existingCampaign, error: lookupError } = await supabase
      .from('campaigns')
      .select('id')
      .eq('id', campaignId)
      .maybeSingle();

    throwIfSupabaseError(lookupError);
    if (!existingCampaign) {
      throw new HttpError(404, 'Campaign not found');
    }

    const { data, error } = await supabase
      .from('deliverables')
      .insert({
        ...payload,
        campaign_id: campaignId,
        due_date: payload.due_date ?? null,
      })
      .select()
      .single();

    throwIfSupabaseError(error);

    const deliverable = data as Deliverable;
    res.status(201).json({
      deliverable: {
        ...deliverable,
        fee: Number(deliverable.fee),
      },
    });
  })
);
