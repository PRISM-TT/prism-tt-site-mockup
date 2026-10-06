-- Preserve the full 12-digit registration number as text, including zeroes.
-- Fail safely if an existing non-test import needs organizer review.
set local lock_timeout = '5s';
alter table triad.users add constraint registration_number_format
  check (registration_number ~ '^[0-9]{12}$') not valid;
alter table triad.users validate constraint registration_number_format;
-- The last six digits identify a participant within the first two year digits.
create unique index users_registration_year_suffix_unique
  on triad.users (left(registration_number, 2), right(registration_number, 6));
