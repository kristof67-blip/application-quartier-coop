-- Quartier Coop · programmation du nettoyage automatique (chaque nuit vers 3 h 15, heure de Paris l'hiver : 2 h 15 UTC)
-- À lancer UNE FOIS dans Supabase > SQL Editor, APRÈS le déploiement de la fonction « purge-publications ».
-- Remplacez  VOTRE_PURGE_SECRET  par le même texte que le secret PURGE_SECRET de la fonction (2 endroits à ne pas oublier : ici seulement).

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('purge-publications') where exists (select 1 from cron.job where jobname = 'purge-publications');

select cron.schedule(
  'purge-publications',
  '15 2 * * *',
  $qc$ select net.http_post(
       url := 'https://cfdmvlpmyzwrupzphtha.supabase.co/functions/v1/purge-publications',
       headers := jsonb_build_object('Content-Type', 'application/json', 'x-purge-secret', 'VOTRE_PURGE_SECRET'),
       body := '{}'::jsonb
     ) $qc$
);

-- Pour vérifier : select jobname, schedule, active from cron.job;
-- Pour voir les passages : select status, start_time from cron.job_run_details order by start_time desc limit 5;
-- Pour arrêter : select cron.unschedule('purge-publications');
