import fs from "node:fs/promises";
import path from "node:path";

const GEO_CACHE_PATH = "./src/assets/geo-cache.json";
const INCIDENTS_PATH = "./src/assets/incidents-grouped.json";
const BACKUP_DIR = "./backups";

// Rate limiting for Google API (50 requests per second max, we'll use 10/sec to be safe)
const GOOGLE_RATE_LIMIT_MS = 100;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Google Geocoding API
 * @param {string} query
 * @returns {Promise<{lat:number,lng:number,formatted_address:string} | null>}
 */
async function geocodeGoogle(query) {
  const key = process.env.GOOGLE_MAPS_KEY;
  if (!key) {
    throw new Error("GOOGLE_MAPS_KEY environment variable not set!");
  }

  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
  url.searchParams.set("address", query);
  url.searchParams.set("region", "gr");
  url.searchParams.set("language", "el");
  url.searchParams.set("key", key);

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Google HTTP ${res.status} for ${query}`);
  }

  const data = await res.json();

  if (data.status === "ZERO_RESULTS") {
    return null;
  }

  if (data.status !== "OK" || !data.results?.length) {
    console.warn(`Google API status: ${data.status} for query: ${query}`);
    return null;
  }

  const loc = data.results[0].geometry.location;
  return {
    lat: Number(loc.lat),
    lng: Number(loc.lng),
    formatted_address: data.results[0].formatted_address || "",
  };
}

/**
 * Clean text (remove km markers, abbreviations, etc.)
 */
function cleanText(s) {
  return String(s || "")
    .replace(/\b\d+([.,]\d+)?ο?\s*χλμ\.?\b/gi, "") // 146,8ο χλμ
    .replace(/\bχ\/θ\b/gi, "") // χ/θ
    .replace(/\bΧ\/Θ\b/g, "")
    .replace(/\bΑ\/Κ\b/gi, "Ανισόπεδος Κόμβος") // Α/Κ -> Ανισόπεδος Κόμβος
    .replace(/\bΔ\/ΣΗ\b/gi, "Διασταύρωση") // Δ/ΣΗ -> Διασταύρωση
    .replace(/\bΕ\.Ο\.\b/gi, "Εθνική Οδός") // Ε.Ο. -> Εθνική Οδός
    .replace(/\bΠ\.Ε\.Ο\.\b/gi, "Παλαιά Εθνική Οδός") // Π.Ε.Ο. -> Παλαιά Εθνική Οδός
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Build multiple query variations for better geocoding accuracy
 */
function buildQueries(location) {
  const cleaned = cleanText(location);

  return [
    `${location}, Ελλάδα`, // Original
    `${cleaned}, Ελλάδα`, // Cleaned version
    `${location}`, // Without Greece
    `${cleaned}`, // Cleaned without Greece
  ].filter(Boolean);
}

/**
 * Create timestamped backup
 */
async function createBackup(content) {
  try {
    await fs.mkdir(BACKUP_DIR, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, -5);
    const backupPath = path.join(BACKUP_DIR, `geo-cache-${timestamp}.json`);

    await fs.writeFile(backupPath, content, "utf8");
    console.log(`✅ Backup created: ${backupPath}`);
  } catch (err) {
    console.error(`❌ Failed to create backup: ${err.message}`);
  }
}

/**
 * Geocode a single location with retry logic
 */
async function geocodeWithRetry(location, maxRetries = 3) {
  const queries = buildQueries(location);

  for (const query of queries) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const result = await geocodeGoogle(query);
        if (result) {
          console.log(`  ✓ Found: ${result.formatted_address}`);
          return { ...result, query_used: query };
        }
      } catch (err) {
        console.error(`  ⚠ Attempt ${attempt}/${maxRetries} failed for "${query}": ${err.message}`);
        if (attempt < maxRetries) {
          await sleep(1000); // Wait 1 second before retry
        }
      }

      await sleep(GOOGLE_RATE_LIMIT_MS);
    }
  }

  console.log(`  ✗ No results found for any query variation`);
  return null;
}

/**
 * Extract all unique locations from incidents-grouped.json
 */
async function extractLocations() {
  const incidentsRaw = await fs.readFile(INCIDENTS_PATH, "utf8");
  const incidents = JSON.parse(incidentsRaw);

  const locations = new Set();

  Object.entries(incidents).forEach(([_, data]) => {
    if (data.incidents && Array.isArray(data.incidents)) {
      data.incidents.forEach((incident) => {
        if (incident.location) {
          locations.add(incident.location);
        }
      });
    }
  });

  return Array.from(locations);
}

/**
 * Main geocoding function
 */
async function main() {
  console.log("🚀 Starting geocoding process...\n");

  // Check for API key
  if (!process.env.GOOGLE_MAPS_KEY) {
    console.error("❌ Error: GOOGLE_MAPS_KEY environment variable not set!");
    console.error("Please set it in your environment or create a .env file");
    process.exit(1);
  }

  // Read current geo-cache
  let geoCache = {};
  try {
    const geoCacheRaw = await fs.readFile(GEO_CACHE_PATH, "utf8");
    geoCache = JSON.parse(geoCacheRaw);
    console.log(`📂 Loaded existing geo-cache with ${Object.keys(geoCache).length} entries\n`);
  } catch (err) {
    console.log("📂 No existing geo-cache found, starting fresh\n");
  }

  // Extract all locations from incidents
  console.log("📍 Extracting locations from incidents...");
  const allLocations = await extractLocations();
  console.log(`Found ${allLocations.length} unique locations\n`);

  // Filter locations that need geocoding
  const locationsToGeocode = allLocations.filter((location) => {
    const existing = geoCache[location];
    const hasValidCoords =
      existing?.lat != null &&
      existing?.lng != null &&
      Number.isFinite(Number(existing.lat)) &&
      Number.isFinite(Number(existing.lng));

    return !hasValidCoords;
  });

  console.log(`🔍 Locations needing geocoding: ${locationsToGeocode.length}`);
  console.log(`✓ Already geocoded: ${allLocations.length - locationsToGeocode.length}\n`);

  if (locationsToGeocode.length === 0) {
    console.log("✅ All locations already have coordinates!");
    return;
  }

  // Create backup before making changes
  const currentContent = JSON.stringify(geoCache, null, 2);
  await createBackup(currentContent);

  // Geocode missing locations
  console.log(`\n🌍 Starting geocoding for ${locationsToGeocode.length} locations...\n`);

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < locationsToGeocode.length; i++) {
    const location = locationsToGeocode[i];
    console.log(`[${i + 1}/${locationsToGeocode.length}] Geocoding: ${location}`);

    const result = await geocodeWithRetry(location);

    if (result) {
      geoCache[location] = {
        lat: result.lat,
        lng: result.lng,
        label: location,
        geocoded_from: result.formatted_address,
        geocode_query: result.query_used,
        geocoded_at: new Date().toISOString(),
        source: "google",
      };
      successCount++;
    } else {
      // Still create entry but with null coordinates
      geoCache[location] = {
        lat: null,
        lng: null,
        label: location,
        geocode_failed: true,
        last_attempt: new Date().toISOString(),
      };
      failCount++;
    }

    // Save progress after every 5 locations
    if ((i + 1) % 5 === 0) {
      await fs.writeFile(GEO_CACHE_PATH, JSON.stringify(geoCache, null, 2), "utf8");
      console.log(`  💾 Progress saved (${i + 1}/${locationsToGeocode.length})\n`);
    }
  }

  // Final save
  await fs.writeFile(GEO_CACHE_PATH, JSON.stringify(geoCache, null, 2), "utf8");

  // Summary
  console.log("\n" + "=".repeat(50));
  console.log("📊 GEOCODING SUMMARY");
  console.log("=".repeat(50));
  console.log(`✅ Successfully geocoded: ${successCount}`);
  console.log(`❌ Failed to geocode: ${failCount}`);
  console.log(`📁 Total entries in cache: ${Object.keys(geoCache).length}`);
  console.log(`💾 Saved to: ${GEO_CACHE_PATH}`);
  console.log("=".repeat(50) + "\n");

  if (failCount > 0) {
    console.log("\n⚠ The following locations could not be geocoded:");
    Object.entries(geoCache)
      .filter(([_, entry]) => entry.geocode_failed)
      .forEach(([location, _]) => console.log(`  - ${location}`));
    console.log("\nYou may need to manually add coordinates for these locations.");
  }
}

main().catch((err) => {
  console.error("\n❌ Fatal error:", err);
  process.exit(1);
});
