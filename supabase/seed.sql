-- =====================================================================
-- Campus Connect — demo data
-- PART A: run right after schema.sql.
-- PART B: run AFTER the demo accounts have signed up through the app.
-- =====================================================================

-- ---------------- PART A: clubs, events, announcements ----------------

insert into public.clubs (name, slug, description, icon) values
  ('Web Development',        'web-development',        'React, Node, design systems and everything that ships to a browser.', '🌐'),
  ('AI & Machine Learning',  'ai-machine-learning',    'Papers, projects, Kaggle teams and model talk.',                      '🤖'),
  ('Competitive Programming','competitive-programming','Contest prep, problem discussions and ICPC team practice.',          '🏆'),
  ('Cyber Security',         'cyber-security',         'CTFs, secure coding and responsible disclosure.',                    '🛡️'),
  ('Final Year Projects',    'final-year-projects',    'Find teammates, supervisors and share FYP progress.',                '🎓'),
  ('Notes & Resources',      'notes-resources',        'Course notes, past papers and useful links by semester.',            '📚')
on conflict (slug) do nothing;

insert into public.events (title, description, venue, starts_at, ends_at, status) values
  ('Air Nexus 2026 Webathon', 'Department-level webathon. Build, ship and present in 4 hours.', 'CS Lab 1', now() + interval '2 days', now() + interval '2 days 4 hours', 'scheduled'),
  ('Intro to Git & GitHub Workshop', 'Hands-on session for 1st and 2nd semester students.', 'Seminar Hall', now() + interval '6 days', now() + interval '6 days 2 hours', 'scheduled'),
  ('FYP Proposal Defense', 'Proposal presentations for final year students.', 'Conference Room', now() + interval '12 days', null, 'scheduled'),
  ('AI Guest Lecture', 'Industry talk on applied machine learning.', 'Main Auditorium', now() - interval '5 days', now() - interval '5 days' + interval '90 minutes', 'scheduled'),
  ('Sports Gala Planning Meet', 'Moved to next month.', 'Room 204', now() + interval '3 days', null, 'cancelled');

insert into public.announcements (title, body, link_url, is_pinned, published_at) values
  ('Mid-term examination schedule released', 'The mid-term schedule for all semesters is now available. Check your section timings carefully.', null, true, now() - interval '1 day'),
  ('Webathon registrations open', 'Teams of up to three can register for the Air Nexus 2026 Webathon until Friday.', null, false, now() - interval '3 days'),
  ('Library hours extended', 'The department library will remain open until 8 PM during exams.', null, false, now() - interval '6 days');


-- ---------------- PART B: promote demo accounts ----------------
-- First sign up in the app with these emails (any password, 6+ chars):
--   hod@uos.edu.pk, cr@uos.edu.pk, gr@uos.edu.pk, mod@uos.edu.pk, student@uos.edu.pk
-- Then run the block below.

-- Remove duplicates in case Part A was run more than once
delete from public.announcements a using public.announcements b where a.title = b.title and a.ctid > b.ctid;
delete from public.events a using public.events b where a.title = b.title and a.ctid > b.ctid;

update public.profiles p set role = 'admin', admin_title = 'HOD'
  from auth.users u where u.id = p.id and u.email = 'hod@uos.edu.pk';
update public.profiles p set role = 'admin', admin_title = 'Head CR'
  from auth.users u where u.id = p.id and u.email = 'cr@uos.edu.pk';
update public.profiles p set role = 'admin', admin_title = 'Head GR'
  from auth.users u where u.id = p.id and u.email = 'gr@uos.edu.pk';

-- mod@uos.edu.pk moderates Web Development (and is a member of it)
insert into public.club_members (club_id, user_id)
  select c.id, u.id from public.clubs c, auth.users u
  where c.slug = 'web-development' and u.email = 'mod@uos.edu.pk'
on conflict do nothing;
insert into public.club_moderators (club_id, user_id)
  select c.id, u.id from public.clubs c, auth.users u
  where c.slug = 'web-development' and u.email = 'mod@uos.edu.pk'
on conflict do nothing;

-- Attribute seeded announcements/events to the HOD
update public.announcements set author_id = (select id from auth.users where email = 'hod@uos.edu.pk') where author_id is null;
update public.events        set created_by = (select id from auth.users where email = 'hod@uos.edu.pk') where created_by is null;
