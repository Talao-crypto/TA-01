-- Corrige apenas a cerveja fictícia original ainda não editada por organizador.
-- Novos seeds inserem esse metadado explicitamente; configurações editadas são preservadas.
UPDATE nopique.products SET alcoholic=true,version=version+1
WHERE id='40000000-0000-4000-8000-000000000003'
AND event_id='20000000-0000-4000-8000-000000000001'
AND organization_id='10000000-0000-4000-8000-000000000001'
AND name='Cerveja' AND version=1 AND alcoholic=false;
