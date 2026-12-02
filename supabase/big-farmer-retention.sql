select cron.unschedule(jobid)
from cron.job
where jobname = 'delete-expired-bf-leads';

select cron.schedule(
  'delete-expired-bf-leads',
  '0 3 * * *',
  $$
    delete from public.lead_submissions
    where created_at < now() - interval '12 months';
  $$
);
