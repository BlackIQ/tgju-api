SELECT
    status_code,
    COUNT(*) AS total_requests,
    ROUND(
        COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2
    ) AS percentage
FROM requests
GROUP BY status_code
ORDER BY total_requests DESC;
