-- A point now sits either on a wall face, as before, or freely in a room, so its place moves under
-- position: { kind: 'wall', wallId, face, anchor, anchorWallId, offsetCm }, or { kind: 'free', x, y },
-- each axis being { wallId, face, offsetCm }: offsetCm from that face of that wall along the axis.
update public.floors
set points = (
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', point -> 'id',
        'position', (point - 'id' - 'elements') || '{"kind": "wall"}'::jsonb,
        'elements', point -> 'elements'
      )
    ),
    '[]'::jsonb
  )
  from jsonb_array_elements(points) as point
)
where points <> '[]'::jsonb;
