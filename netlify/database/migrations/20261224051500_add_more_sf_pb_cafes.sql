-- Expand CafeSpeed with 18 additional REAL coffee shops across Cow Hollow, Castro,
-- Dogpatch, Inner Sunset, Outer Sunset (SF), and Pacific Beach (SD).
-- Zero fake speeds: all speed fields remain NULL (0 tests) until verified checks are submitted.

INSERT INTO cafes (id, name, city, neighborhood, address, hours, lat, lng, map_x, map_y, outlets, call_friendly, seating, wifi_note)
VALUES
  -- San Francisco — Cow Hollow
  ('sf-ch-wrecking-ball', 'Wrecking Ball Coffee Roasters', 'San Francisco', 'Cow Hollow', '2271 Union St, San Francisco, CA 94123', NULL, 37.7972, -122.4375, 222, 198, NULL, NULL, 'Compact brew bar', NULL),
  ('sf-ch-motoring', 'Motoring Coffee', 'San Francisco', 'Cow Hollow', '1525 Union St, San Francisco, CA 94123', 'Daily 7 AM – 5 PM', 37.7985, -122.4243, 355, 190, NULL, NULL, 'Historic warehouse space', NULL),
  ('sf-ch-union-roastery', 'Union Street Coffee Roastery', 'San Francisco', 'Cow Hollow', '2191 Union St, San Francisco, CA 94123', NULL, 37.7973, -122.4357, 260, 206, NULL, NULL, 'Neighborhood roastery seating', NULL),
  ('sf-ch-franko', 'Franko & Friends', 'San Francisco', 'Cow Hollow', '2055 Union St Ste B, San Francisco, CA 94123', 'Sun–Tue 8 AM – 3 PM, Wed–Sat 8 AM – 3 PM & 5 – 10 PM', 37.7976, -122.4334, 304, 194, NULL, NULL, 'Cafe & brunch seating', NULL),

  -- San Francisco — Castro
  ('sf-castro-coffee-co', 'Castro Coffee Company', 'San Francisco', 'Castro', '427 Castro St, San Francisco, CA 94114', 'Mon–Fri 7 AM – 8 PM, Sat–Sun 8 AM – 8 PM', 37.7621, -122.4350, 312, 412, NULL, NULL, 'Neighborhood cafe', NULL),
  ('sf-castro-poesia', 'Poesia Cafe', 'San Francisco', 'Castro', '4076 18th St, San Francisco, CA 94114', 'Mon 8 AM – 5 PM, Tue–Thu 7:30 AM – 5 PM, Fri–Sat 7:30 AM – 6 PM, Sun 8 AM – 6 PM', 37.7609, -122.4338, 352, 434, NULL, NULL, 'Indoor + cafe seating', NULL),
  ('sf-castro-de-casa', 'Cafe de Casa — Castro', 'San Francisco', 'Castro', '3985 17th St, San Francisco, CA 94114', NULL, 37.7625, -122.4342, 342, 386, NULL, NULL, 'Casual seating', NULL),

  -- San Francisco — Dogpatch
  ('sf-dp-coffeeshop', 'CoffeeShop — Dogpatch', 'San Francisco', 'Dogpatch', '900 22nd St, San Francisco, CA 94107', 'Daily 7 AM – 6 PM', 37.7580, -122.3905, 678, 424, NULL, NULL, 'Neighborhood cafe', NULL),
  ('sf-dp-linea', 'Linea Coffee Roasting + Caffe', 'San Francisco', 'Dogpatch', '1125 Mariposa St, San Francisco, CA 94107', 'Mon–Fri 7 AM – 4 PM, Sat–Sun 7 AM – 5 PM', 37.7634, -122.3976, 636, 392, NULL, NULL, 'Roastery + cafe seating', NULL),

  -- San Francisco — Inner Sunset
  ('sf-is-tartine', 'Tartine Inner Sunset', 'San Francisco', 'Inner Sunset', '1226 9th Ave, San Francisco, CA 94122', 'Daily 8 AM – 4 PM', 37.7649, -122.4664, 184, 384, NULL, NULL, 'Bakery + cafe seating', NULL),
  ('sf-is-snowbird', 'Snowbird Coffee', 'San Francisco', 'Inner Sunset', '1352 9th Ave A, San Francisco, CA 94122', 'Daily 8 AM – 4 PM', 37.7631, -122.4664, 178, 420, NULL, NULL, 'Compact standing bar + bench', NULL),
  ('sf-is-la-flore', 'Cafe La Flore Irving', 'San Francisco', 'Inner Sunset', '1340 Irving St, San Francisco, CA 94122', 'Daily 8 AM – 7 PM', 37.7635, -122.4726, 138, 396, NULL, NULL, 'Indoor neighborhood cafe', NULL),

  -- San Francisco — Outer Sunset
  ('sf-os-andytown-lawton', 'Andytown Coffee Roasters — Lawton', 'San Francisco', 'Outer Sunset', '3655 Lawton St, San Francisco, CA 94122', 'Daily 7 AM – 5 PM', 37.7570, -122.5023, 72, 434, NULL, NULL, 'Cozy beachside cafe', NULL),
  ('sf-os-andytown-taraval', 'Andytown Coffee Roasters — Taraval', 'San Francisco', 'Outer Sunset', '3629 Taraval St, San Francisco, CA 94116', 'Mon–Thu 8 AM – 3 PM', 37.7426, -122.5051, 88, 482, NULL, NULL, 'Beach cafe seating', NULL),
  ('sf-os-henrys', 'Henry''s House of Coffee', 'San Francisco', 'Outer Sunset', '1618 Noriega St, San Francisco, CA 94122', 'Mon–Fri 6 AM – 5 PM, Sat–Sun 7 AM – 5 PM', 37.7540, -122.4810, 122, 456, NULL, NULL, 'Classic neighborhood roaster', NULL),

  -- Pacific Beach, San Diego (additional real spots)
  ('pb-pump', 'Pump Coffee', 'Pacific Beach', 'Pacific Beach', '4150 Mission Blvd Ste 159, San Diego, CA 92109', 'Daily 7 AM – 6 PM', 32.7924, -117.2554, 155, 396, NULL, NULL, 'Indoor + outdoor seating', NULL),
  ('pb-matinal', 'Café Matinal', 'Pacific Beach', 'Pacific Beach', '3804 Ingraham St Spot 2, San Diego, CA 92109', 'Mon–Sat 7:30 AM – 5 PM, Sun 7:30 AM – 4 PM', 32.7905, -117.2392, 600, 412, NULL, NULL, 'Crown Point neighborhood cafe', NULL),
  ('pb-di-talya', 'Caffé di Talya', 'Pacific Beach', 'Pacific Beach', '837 Turquoise St, San Diego, CA 92109', 'Daily 7 AM – 2 PM & 5 – 9 PM', 32.8058, -117.2543, 215, 72, NULL, NULL, 'Neighborhood coffee shop', NULL)
ON CONFLICT (id) DO NOTHING;
