SELECT
    user_agent,
    COUNT(*) AS total_requests,
    COUNT(DISTINCT ip_address) AS unique_ips,
    COUNT(DISTINCT client_id) AS unique_clients
FROM requests
WHERE user_agent IS NOT NULL
GROUP BY user_agent
ORDER BY total_requests DESC
LIMIT 20;
