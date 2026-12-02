select cron.unschedule(jobid)
from cron.job
where jobname = 'delete-expired-portfolio-contacts';

select cron.schedule(
  'delete-expired-portfolio-contacts',
  '0 4 * * *',
  $$
    delete from public.portfolio_contact_submissions
    where created_at < now() - interval '12 months';
  $$
);
