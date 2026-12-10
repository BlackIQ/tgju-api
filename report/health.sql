SELECT
    DATE(created_at) AS date,
    COUNT(*) AS total_requests,
    COUNT(*) FILTER (
        WHERE status_code BETWEEN 200 AND 299
    ) AS successful_requests,
    COUNT(*) FILTER (
        WHERE status_code BETWEEN 400 AND 499
    ) AS client_errors,
    COUNT(*) FILTER (
        WHERE status_code BETWEEN 500 AND 599
    ) AS server_errors,
    ROUND(
        COUNT(*) FILTER (
            WHERE status_code BETWEEN 200 AND 299
        ) * 100.0 / NULLIF(COUNT(*), 0), 2
    ) AS success_rate,
    ROUND(
        AVG(response_time)::numeric, 4
    ) AS avg_response_time,
    ROUND(
        PERCENTILE_CONT(0.95)
        WITHIN GROUP (ORDER BY response_time)::numeric, 4
    ) AS p95_response_time
FROM requests
GROUP BY DATE(created_at)
ORDER BY date DESC;
