-- Remove accidental speed checks submitted to Yipao Coffee when tester meant Pump Coffee.
DELETE FROM speed_checks
WHERE cafe_id = 'pb-yipao'
  AND id IN (
    'cf242b55-ef6f-45a5-91ac-44de35cc081e',
    '54e3316d-ecc3-49fc-b323-cae87c878509'
  );

UPDATE cafes
SET
  avg_download_mbps = NULL,
  avg_upload_mbps = NULL,
  avg_ping_ms = NULL,
  check_count = 0,
  has_screenshot = false,
  last_checked_at = NULL,
  last_checked_by_display = NULL
WHERE id = 'pb-yipao'
  AND NOT EXISTS (SELECT 1 FROM speed_checks WHERE cafe_id = 'pb-yipao');
