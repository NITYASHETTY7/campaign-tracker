import { Router } from 'express';
import { supabase } from '../config/supabase';
import { Deliverable } from '../types/models';
import {
  asyncHandler,
  parseInput,
  throwIfSupabaseError,
} from '../utils/http';
import {
  updateDeliverableSchema,
  uuidParamSchema,
} from '../validation/schemas';

export const deliverablesRouter = Router();

// PATCH /api/deliverables/:id - update status, fee, disclosure, etc.
deliverablesRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseInput(uuidParamSchema, req.params.id);
    const updates = parseInput(updateDeliverableSchema, req.body);

    const { data, error } = await supabase
      .from('deliverables')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    throwIfSupabaseError(error, 'Deliverable not found');

    const deliverable = data as Deliverable;
    res.json({
      deliverable: {
        ...deliverable,
        fee: Number(deliverable.fee),
      },
    });
  })
);

// DELETE /api/deliverables/:id - remove a deliverable
deliverablesRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseInput(uuidParamSchema, req.params.id);

    const { data, error } = await supabase
      .from('deliverables')
      .delete()
      .eq('id', id)
      .select('id')
      .single();

    throwIfSupabaseError(error, 'Deliverable not found');

    res.json({ deletedId: (data as { id: string }).id });
  })
);
