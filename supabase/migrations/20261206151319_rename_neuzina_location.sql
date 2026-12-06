-- Keep the existing location row so reservations and schedules keep their references.
update public.locations
set name = 'Neuzina', slug = 'neuzina'
where slug = 'neuzin' and name = 'Neuzin';
