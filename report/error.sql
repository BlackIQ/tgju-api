SELECT
    method,
    endpoint,
    COUNT(*) AS total_errors,
    COUNT(*) FILTER (
        WHERE status_code BETWEEN 400 AND 499
    ) AS client_errors,
    COUNT(*) FILTER (
        WHERE status_code BETWEEN 500 AND 599
    ) AS server_errors,
    ROUND(
        AVG(response_time)::numeric, 4
    ) AS avg_response_time
FROM requests
WHERE status_code >= 400
GROUP BY method, endpoint
ORDER BY total_errors DESC
LIMIT 20;
