SELECT
    DATE_TRUNC('hour', created_at) AS hour,
    COUNT(*) AS total_requests,
    COUNT(*) FILTER (
        WHERE status_code BETWEEN 200 AND 299
    ) AS successful_requests,
    COUNT(*) FILTER (
        WHERE status_code >= 400
    ) AS failed_requests,
    ROUND(
        AVG(response_time)::numeric, 4
    ) AS avg_response_time
FROM requests
WHERE created_at >= NOW() - INTERVAL '24 hours'
GROUP BY hour
ORDER BY hour;
