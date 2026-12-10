SELECT
    method,
    endpoint,
    COUNT(*) AS total_requests,
    ROUND(
        AVG(response_time)::numeric, 4
    ) AS avg_response_time,
    ROUND(
        PERCENTILE_CONT(0.50)
        WITHIN GROUP (ORDER BY response_time)::numeric, 4
    ) AS p50,
    ROUND(
        PERCENTILE_CONT(0.95)
        WITHIN GROUP (ORDER BY response_time)::numeric, 4
    ) AS p95,
    ROUND(
        PERCENTILE_CONT(0.99)
        WITHIN GROUP (ORDER BY response_time)::numeric, 4
    ) AS p99,
    ROUND(
        MAX(response_time)::numeric, 4
    ) AS max_response_time
FROM requests
WHERE response_time IS NOT NULL
GROUP BY method, endpoint
ORDER BY avg_response_time DESC;
