-- A floor's step is the furthest it has reached; done means past the last one, so its plan is finished.
alter table public.floors drop constraint floors_step_check;
alter table public.floors add constraint floors_step_check
  check (step in ('file', 'crop', 'scale', 'walls', 'dimensions', 'openings', 'done'));
