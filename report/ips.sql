SELECT
    ip_address,
    COUNT(*) AS total_requests,
    COUNT(DISTINCT endpoint) AS unique_endpoints,
    COUNT(DISTINCT client_id) AS unique_clients,
    ROUND(AVG(response_time)::numeric, 4) AS avg_response_time,
    COUNT(*) FILTER (
        WHERE status_code >= 400
    ) AS failed_requests
FROM requests
WHERE ip_address IS NOT NULL
GROUP BY ip_address
ORDER BY total_requests DESC
LIMIT 20;
