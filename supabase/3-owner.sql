-- Gives one login access to the dashboard.
-- First: Supabase > Authentication > Users > Add user > Create new user (tick Auto Confirm User).
-- Then put that email below and run this.
insert into public.admins (user_id)
select id from auth.users where lower(email) = lower('owner@example.com')
on conflict do nothing;

-- This should list the email. If it is empty, the email above doesn't match the user you created.
select u.email as can_use_the_dashboard from public.admins a join auth.users u on u.id = a.user_id;
