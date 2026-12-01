-- Electrical points on wall faces: [{ id, wallId, face, anchor, anchorWallId, offsetCm, elements }],
-- elements being [{ kind, quantity }]. A point sits on the face of its wall named by face, offsetCm
-- from a corner of that face to its centre, measured as an opening is (see floor_openings).
alter table public.floors add column points jsonb not null default '[]'::jsonb;
