-- Fictional demo team. Running this again preserves existing profiles and reviews.
insert into public.profiles (name, email, department, designation, role)
values
  ('Meera Khanna', 'manager@example.com', 'Operations', 'Team Manager', 'manager'),
  ('Aarav Sharma', 'employee01@example.com', 'Engineering', 'Frontend Developer', 'employee'),
  ('Neha Gupta', 'employee02@example.com', 'Design', 'Product Designer', 'employee'),
  ('Rohan Verma', 'employee03@example.com', 'Operations', 'Operations Analyst', 'employee'),
  ('Isha Nair', 'employee04@example.com', 'Engineering', 'QA Engineer', 'employee'),
  ('Vikram Joshi', 'employee05@example.com', 'Finance', 'Accounts Executive', 'employee'),
  ('Ananya Sen', 'employee06@example.com', 'Sales', 'Sales Associate', 'employee'),
  ('Kabir Mehta', 'employee07@example.com', 'Operations', 'Logistics Coordinator', 'employee'),
  ('Sana Ali', 'employee08@example.com', 'Support', 'Support Specialist', 'employee'),
  ('Dev Patel', 'employee09@example.com', 'Engineering', 'Backend Developer', 'employee'),
  ('Maya Rao', 'employee10@example.com', 'Marketing', 'Content Writer', 'employee'),
  ('Arjun Das', 'employee11@example.com', 'Sales', 'Account Executive', 'employee'),
  ('Riya Kapoor', 'employee12@example.com', 'Human Resources', 'HR Coordinator', 'employee'),
  ('Aditya Jain', 'employee13@example.com', 'Finance', 'Financial Analyst', 'employee'),
  ('Kavya Menon', 'employee14@example.com', 'Design', 'Visual Designer', 'employee'),
  ('Priya Singh', 'employee15@example.com', 'Marketing', 'Marketing Associate', 'employee'),
  ('Rahul Verma', 'employee16@example.com', 'Operations', 'Dispatch Coordinator', 'employee'),
  ('Diya Shah', 'employee17@example.com', 'Support', 'Support Associate', 'employee'),
  ('Nikhil Bose', 'employee18@example.com', 'Engineering', 'Software Engineer', 'employee'),
  ('Tara Iyer', 'employee19@example.com', 'Sales', 'Sales Assistant', 'employee'),
  ('Aman Roy', 'employee20@example.com', 'Operations', 'Operations Trainee', 'employee')
on conflict (email) do nothing;

-- 14 complete this month, 6 pending. Employee 19 has one past review,
-- and employee 20 has no history yet.
with periods as (
  select
    n as months_ago,
    (date_trunc('month', now() at time zone 'Asia/Kolkata') - make_interval(months => n))::date as month
  from generate_series(0, 3) as n
),
examples (example_no, quality, attendance, teamwork, feedback) as (
  values
    (0, 4, 5, 3, 'Your work was accurate and on time. Share handoff notes earlier so the next person can plan.'),
    (1, 5, 4, 5, 'Your checklist helped the team catch errors before delivery. Please walk the new starters through it.'),
    (2, 3, 5, 4, 'Thanks for covering the morning check-ins. Use the review checklist to reduce small corrections.'),
    (3, 4, 4, 4, 'Your weekly updates were clear. Flag dependencies at the start of each week.'),
    (4, 5, 5, 4, 'You met every deadline and kept the work consistent. Share your planning routine with the team.'),
    (5, 4, 3, 5, 'You helped two colleagues finish their tasks. Please give the team earlier notice of schedule changes.')
)
insert into public.reviews
  (employee_id, manager_id, review_month, output_quality, attendance, teamwork, comment, created_at)
select
  employee.id, manager.id, periods.month, examples.quality, examples.attendance,
  examples.teamwork, examples.feedback,
  case when periods.months_ago = 0 then now()
       else (periods.month + time '11:00' + interval '24 days') at time zone 'Asia/Kolkata'
  end
from generate_series(1, 19) as person(num)
join public.profiles employee on employee.email = 'employee' || lpad(person.num::text, 2, '0') || '@example.com'
join public.profiles manager on manager.email = 'manager@example.com'
cross join periods
join examples on examples.example_no = (person.num + periods.months_ago) % 6
where (periods.months_ago = 0 and person.num <= 14)
   or (periods.months_ago > 0 and person.num <= 18)
   or (periods.months_ago = 1 and person.num = 19)
on conflict (employee_id, review_month) do nothing;
