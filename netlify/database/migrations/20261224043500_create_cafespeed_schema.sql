-- CafeSpeed schema: real coffee shops + crowdsourced Wi-Fi speed checks
-- Privacy rule: contributor_email_private is NEVER returned by public API endpoints.

CREATE TABLE IF NOT EXISTS cafes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  address TEXT NOT NULL,
  hours TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  map_x INTEGER NOT NULL DEFAULT 400,
  map_y INTEGER NOT NULL DEFAULT 275,
  outlets TEXT,
  call_friendly TEXT,
  seating TEXT,
  wifi_note TEXT,
  avg_download_mbps DOUBLE PRECISION,
  avg_upload_mbps DOUBLE PRECISION,
  avg_ping_ms DOUBLE PRECISION,
  check_count INTEGER NOT NULL DEFAULT 0,
  has_screenshot BOOLEAN NOT NULL DEFAULT FALSE,
  last_checked_at TIMESTAMPTZ,
  last_checked_by_display TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS speed_checks (
  id TEXT PRIMARY KEY,
  cafe_id TEXT NOT NULL REFERENCES cafes(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('built_in_test', 'screenshot_upload')),
  download_mbps DOUBLE PRECISION NOT NULL CHECK (download_mbps > 0 AND download_mbps <= 2000),
  upload_mbps DOUBLE PRECISION CHECK (upload_mbps IS NULL OR (upload_mbps > 0 AND upload_mbps <= 2000)),
  ping_ms DOUBLE PRECISION CHECK (ping_ms IS NULL OR (ping_ms >= 0 AND ping_ms <= 5000)),
  screenshot_key TEXT,
  contributor_email_private TEXT,
  contributor_display TEXT NOT NULL DEFAULT 'Anonymous',
  note TEXT,
  geo_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cafes_city_neighborhood ON cafes(city, neighborhood);
CREATE INDEX IF NOT EXISTS idx_speed_checks_cafe_id ON speed_checks(cafe_id, created_at DESC);

-- Seed REAL coffee shops across San Francisco and Pacific Beach, San Diego.
-- All speed fields intentionally start NULL (0 checks) — no fake speed measurements!
INSERT INTO cafes (id, name, city, neighborhood, address, hours, lat, lng, map_x, map_y, outlets, call_friendly, seating, wifi_note)
VALUES
  -- Pacific Beach, San Diego
  ('pb-better-buzz-west', 'Better Buzz Coffee — PB West', 'Pacific Beach', 'Pacific Beach', '1186 Garnet Ave, San Diego, CA 92109', 'Daily 5 AM – 7 PM', 32.7972, -117.2498, 345, 278, NULL, NULL, 'Indoor + outdoor patio', NULL),
  ('pb-bird-rock', 'Bird Rock Coffee Roasters PB', 'Pacific Beach', 'Pacific Beach', '829 Garnet Ave, San Diego, CA 92109', 'Daily 6:30 AM – 4 PM', 32.7966, -117.2545, 205, 278, NULL, NULL, 'Indoor corner seating', NULL),
  ('pb-better-buzz-grand', 'Better Buzz Coffee — Grand', 'Pacific Beach', 'Pacific Beach', '822 Grand Ave, San Diego, CA 92109', 'Daily 6 AM – 5 PM', 32.7950, -117.2546, 205, 342, NULL, NULL, 'Indoor + upstairs patio', NULL),
  ('pb-coffee-cycle', 'Coffee Cycle Roasting', 'Pacific Beach', 'Pacific Beach', '1632 Grand Ave, San Diego, CA 92109', 'Mon–Fri 6 AM – 2 PM, Sat–Sun 7 AM – 2 PM', 32.7965, -117.2412, 560, 342, NULL, NULL, 'Limited sidewalk seating', NULL),
  ('pb-yipao', 'Yipao Coffee', 'Pacific Beach', 'Pacific Beach', '4480 Haines St, San Diego, CA 92109', 'Mon–Thu 7 AM – 2 PM, Fri–Sat 7 AM – 4 PM, Sun 8 AM – 4 PM', 32.7982, -117.2430, 495, 222, NULL, NULL, 'Shaded patio', NULL),
  ('pb-porchlight', 'PorchLight Coffee', 'Pacific Beach', 'Pacific Beach', '4865 Cass St, San Diego, CA 92109', 'Daily 7 AM – 1 PM', 32.8012, -117.2535, 265, 152, NULL, NULL, 'Indoor tables', NULL),
  ('pb-java-earth', 'Java Earth Cafe', 'Pacific Beach', 'Pacific Beach', '4978 Cass St, San Diego, CA 92109', NULL, 32.8027, -117.2534, 265, 108, NULL, NULL, 'Neighborhood cafe seating', NULL),
  ('pb-trident', 'Trident Coffee PB', 'Pacific Beach', 'Pacific Beach', '4462 Mission Blvd Ste 102, San Diego, CA 92109', 'Daily 7 AM – 5 PM', 32.7962, -117.2562, 155, 232, NULL, NULL, 'Indoor bar', NULL),
  ('pb-pacific-bean', 'Pacific Bean Coffee', 'Pacific Beach', 'Pacific Beach', '712 Garnet Ave, San Diego, CA 92109', 'Mon–Fri 7 AM – 2 PM, Sat 7 AM – 5:30 PM, Sun 7 AM – 3 PM', 32.7965, -117.2568, 120, 278, NULL, NULL, 'Indoor + outdoor seating', NULL),
  ('pb-better-buzz-east', 'Better Buzz Coffee — PB East', 'Pacific Beach', 'Pacific Beach', '1909 Garnet Ave, San Diego, CA 92109', 'Daily 4:30 AM – 5 PM', 32.8016, -117.2348, 650, 278, NULL, NULL, 'Drive-thru + patio', NULL),

  -- San Francisco — Marina District
  ('sf-marina-reveille', 'Réveille Coffee Co. — Chestnut', 'San Francisco', 'Marina District', '2268 Chestnut St, San Francisco, CA 94123', 'Daily 7 AM – 5 PM', 37.8005, -122.4404, 215, 150, NULL, NULL, 'Indoor + outdoor seating', NULL),
  ('sf-marina-roastery', 'Chestnut St. Coffee Roastery', 'San Francisco', 'Marina District', '2331 Chestnut St, San Francisco, CA 94123', 'Daily 6:30 AM – 2 PM', 37.8001, -122.4418, 165, 168, NULL, NULL, 'Spread-out window tables', NULL),
  ('sf-marina-blue-bottle', 'Blue Bottle Coffee — Chestnut', 'San Francisco', 'Marina District', '2231 Chestnut St, San Francisco, CA 94123', NULL, 37.8006, -122.4398, 250, 146, NULL, NULL, 'Limited window seating', NULL),
  ('sf-marina-peets', 'Peet''s Coffee — Chestnut', 'San Francisco', 'Marina District', '2080 Chestnut St, San Francisco, CA 94123', 'Opens 6 AM daily', 37.8008, -122.4374, 305, 158, 'Some', NULL, 'Indoor + shaded patio', 'Free Wi-Fi advertised'),
  ('sf-marina-bluestone', 'Bluestone Lane — Steiner St', 'San Francisco', 'Marina District', '3352 Steiner St, San Francisco, CA 94123', 'Opens 7 AM daily', 37.8009, -122.4371, 338, 134, NULL, NULL, 'Corner cafe + sidewalk seating', NULL),
  ('sf-marina-twisted', 'Twisted St. Cafe', 'San Francisco', 'Marina District', '2320 Lombard St, San Francisco, CA 94123', NULL, 37.7995, -122.4399, 198, 214, NULL, NULL, 'Indoor + side tables', NULL),
  ('sf-marina-boho', 'Boho Petite', 'San Francisco', 'Marina District', '2146 Chestnut St, San Francisco, CA 94123', 'Tue–Sat 8:30 AM – 6 PM, Sun 8:30 AM – 5 PM', 37.8007, -122.4384, 278, 182, NULL, NULL, 'Small cafe seating', NULL),
  ('sf-marina-eria', 'La Boulangerie (ERIA Marina)', 'San Francisco', 'Marina District', '2300 Chestnut St, San Francisco, CA 94123', 'Daily 7 AM – 2:30 PM', 37.8004, -122.4411, 142, 130, NULL, NULL, 'Corner bakery seating', NULL),

  -- San Francisco — North Beach
  ('sf-nb-reveille', 'Réveille Coffee — North Beach', 'San Francisco', 'North Beach', '200 Columbus Ave, San Francisco, CA 94133', 'Daily 7:30 AM – 4 PM', 37.7972, -122.4058, 560, 146, NULL, NULL, 'Indoor + outdoor seating', NULL),
  ('sf-nb-trieste', 'Caffe Trieste', 'San Francisco', 'North Beach', '601 Vallejo St, San Francisco, CA 94133', 'Daily 7 AM – 10 PM', 37.7986, -122.4073, 520, 118, NULL, NULL, 'Historic espresso house', NULL),
  ('sf-nb-greco', 'Caffe Greco', 'San Francisco', 'North Beach', '423 Columbus Ave, San Francisco, CA 94133', 'Mon–Thu 7 AM – 10 PM, Fri–Sat 7 AM – 12 AM, Sun 7 AM – 11 PM', 37.7989, -122.4084, 605, 132, NULL, NULL, 'Indoor + spacious parklet', NULL),
  ('sf-nb-angolo', 'Cafe Angolo', 'San Francisco', 'North Beach', '501 Columbus Ave, San Francisco, CA 94133', 'Daily 8 AM – 5 PM', 37.7995, -122.4090, 565, 98, NULL, NULL, 'Neighborhood cafe', NULL),

  -- San Francisco — Pacific Heights / Russian Hill
  ('sf-ph-comptons', 'Compton''s Coffee House', 'San Francisco', 'Pacific Heights', '1910 Fillmore St, San Francisco, CA 94115', NULL, 37.7873, -122.4335, 290, 272, NULL, NULL, 'Indoor tables', 'Wi-Fi available'),
  ('sf-ph-blue-bottle', 'Blue Bottle Coffee — Fillmore', 'San Francisco', 'Pacific Heights', '2453 Fillmore St, San Francisco, CA 94115', 'Daily 5:30 AM – 7 PM', 37.7924, -122.4345, 250, 250, NULL, NULL, 'Indoor seating', NULL),
  ('sf-ph-jane', 'Jane on Fillmore', 'San Francisco', 'Pacific Heights', '2123 Fillmore St, San Francisco, CA 94115', 'Mon–Fri 7 AM – 5 PM, Sat–Sun 8 AM – 5 PM', 37.7892, -122.4339, 326, 298, NULL, NULL, 'Cafe + bakery seating', NULL),
  ('sf-ph-saint-frank', 'Saint Frank Coffee — Polk', 'San Francisco', 'Pacific Heights', '2340 Polk St, San Francisco, CA 94109', NULL, 37.7981, -122.4219, 412, 166, 'Limited', NULL, 'Bright minimalist seating', 'Free weekday Wi-Fi'),

  -- San Francisco — Hayes Valley
  ('sf-hv-ritual', 'Ritual Coffee Roasters — Hayes Valley', 'San Francisco', 'Hayes Valley', '432 Octavia St B, San Francisco, CA 94102', 'Daily 7 AM – 3 PM', 37.7764, -122.4242, 422, 336, NULL, NULL, 'Outdoor patio / kiosk', NULL),
  ('sf-hv-blue-bottle', 'Blue Bottle Coffee — Linden St', 'San Francisco', 'Hayes Valley', '315 Linden St, San Francisco, CA 94102', 'Mon–Thu 6:30 AM – 6 PM, Fri 6:30 AM – 7:30 PM, Sat–Sun 6:30 AM – 7 PM', 37.7764, -122.4232, 382, 356, NULL, NULL, 'Walk-up kiosk + alley', NULL),

  -- San Francisco — SoMa
  ('sf-soma-sightglass', 'Sightglass Coffee — 7th St', 'San Francisco', 'SoMa', '270 7th St, San Francisco, CA 94103', 'Mon–Fri 6:30 AM – 5 PM, Sat–Sun 7 AM – 5 PM', 37.7769, -122.4085, 615, 298, NULL, NULL, 'Large flagship roastery', NULL),
  ('sf-soma-bluestone', 'Bluestone Lane — 2nd St', 'San Francisco', 'SoMa', '55 2nd St, San Francisco, CA 94105', 'Mon & Fri 7 AM – 3 PM, Tue–Thu 7 AM – 5 PM', 37.7885, -122.4005, 668, 250, NULL, NULL, 'Indoor seating', NULL),

  -- San Francisco — Mission District
  ('sf-mission-sightglass', 'Sightglass Coffee — 20th St', 'San Francisco', 'Mission', '3014 20th St, San Francisco, CA 94110', 'Mon–Fri 6:30 AM – 5 PM, Sat–Sun 7 AM – 5 PM', 37.7590, -122.4112, 540, 425, NULL, NULL, 'Roastery + coffee bar', NULL),
  ('sf-mission-ritual', 'Ritual Coffee Roasters — Valencia', 'San Francisco', 'Mission', '1026 Valencia St, San Francisco, CA 94110', 'Daily 6:30 AM – 6 PM', 37.7564, -122.4214, 462, 438, NULL, NULL, 'Indoor + parklet', NULL),
  ('sf-mission-linea', 'Linea Caffe — 18th St', 'San Francisco', 'Mission', '3417 18th St, San Francisco, CA 94110', 'Mon–Thu 7 AM – 2 PM, Fri 7 AM – 4 PM, Sat–Sun 8 AM – 5 PM', 37.7616, -122.4198, 436, 398, NULL, NULL, 'Corner cafe', NULL),
  ('sf-mission-boheme', 'Café La Bohème', 'San Francisco', 'Mission', '3318 24th St, San Francisco, CA 94110', 'Mon–Fri 6 AM – 6 PM, Sat 7 AM – 6 PM, Sun 8 AM – 5 PM', 37.7524, -122.4193, 505, 466, NULL, NULL, 'Spacious neighborhood cafe', NULL)
ON CONFLICT (id) DO NOTHING;
