UPDATE public.clients
SET logo_url = replace(logo_url, 'https://expressly-crafted-web.lovable.app', 'https://scorpionexpress.in')
WHERE logo_url LIKE '%lovable.app%';