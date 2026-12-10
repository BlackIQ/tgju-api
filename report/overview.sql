SELECT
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
    COUNT(*) FILTER (
        WHERE status_code IS NULL
    ) AS incomplete_requests,
    ROUND(
        AVG(response_time)::numeric, 4
    ) AS avg_response_time,
    ROUND(
        MIN(response_time)::numeric, 4
    ) AS min_response_time,
    ROUND(
        MAX(response_time)::numeric, 4
    ) AS max_response_time,
    COUNT(DISTINCT ip_address) AS unique_ips,
    COUNT(DISTINCT client_id) AS unique_clients
FROM requests;
