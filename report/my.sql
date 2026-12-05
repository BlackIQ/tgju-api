SELECT COUNT(*) AS requests FROM public.requests;

SELECT * FROM public.requests
ORDER BY created_at DESC
LIMIT 10;

SELECT DISTINCT status_code FROM public.requests;

SELECT DISTINCT ip_address FROM public.requests;