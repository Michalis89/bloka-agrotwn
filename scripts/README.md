# Geocoding Script για Μπλόκα Αγροτών

Αυτό το script χρησιμοποιεί το Google Geocoding API για να βρει τις γεωγραφικές συντεταγμένες όλων των τοποθεσιών από το `incidents-grouped.json`.

## Προαπαιτούμενα

1. **Google Maps API Key**: Χρειάζεσαι ένα API key από το Google Cloud Console
   - Πήγαινε στο [Google Cloud Console](https://console.cloud.google.com/)
   - Ενεργοποίησε το **Geocoding API**
   - Δημιούργησε ένα API key

2. **Node.js**: Έκδοση 18 ή νεότερη

## Εγκατάσταση

### Windows (PowerShell)

```powershell
# Όρισε το API key ως environment variable
$env:GOOGLE_MAPS_KEY="το-api-key-σου-εδώ"

# Τρέξε το script
node scripts/geocode-blocks.mjs
```

### Windows (Command Prompt)

```cmd
# Όρισε το API key ως environment variable
set GOOGLE_MAPS_KEY=το-api-key-σου-εδώ

# Τρέξε το script
node scripts\geocode-blocks.mjs
```

### Linux/Mac

```bash
# Όρισε το API key ως environment variable
export GOOGLE_MAPS_KEY="το-api-key-σου-εδώ"

# Τρέξε το script
node scripts/geocode-blocks.mjs
```

### Μόνιμη Αποθήκευση του API Key (Προαιρετικό)

Για να μην χρειάζεται να ορίζεις το API key κάθε φορά, μπορείς να το προσθέσεις στο `.env` file:

1. Δημιούργησε ένα `.env` file στο root του project
2. Πρόσθεσε τη γραμμή:
   ```
   GOOGLE_MAPS_KEY=το-api-key-σου-εδώ
   ```
3. Προσθέστε το `.env` στο `.gitignore` για ασφάλεια

## Πώς Λειτουργεί το Script

1. **Διαβάζει** τις τοποθεσίες από το `src/assets/incidents-grouped.json`
2. **Ελέγχει** ποιες τοποθεσίες δεν έχουν ήδη συντεταγμένες στο `src/assets/geo-cache.json`
3. **Δημιουργεί backup** του τρέχοντος geo-cache στον φάκελο `backups/` με timestamp
4. **Καλεί το Google Geocoding API** για κάθε τοποθεσία που λείπει
5. **Αποθηκεύει** τα αποτελέσματα στο `src/assets/geo-cache.json`
6. **Κρατάει πρόοδο** κάθε 5 τοποθεσίες για ασφάλεια

## Χαρακτηριστικά

- ✅ **Αποκλειστικά Google Geocoding API** - Δεν χρησιμοποιεί άλλα APIs
- ✅ **Αυτόματα Backups** - Δημιουργεί timestamped backups πριν κάνει αλλαγές
- ✅ **Έξυπνη Επεξεργασία** - Καθαρίζει το κείμενο (αφαιρεί χλμ, χ/θ, κλπ) για καλύτερα αποτελέσματα
- ✅ **Retry Logic** - Προσπαθεί 3 φορές αν αποτύχει ένα query
- ✅ **Query Variations** - Δοκιμάζει πολλές παραλλαγές του query
- ✅ **Rate Limiting** - Σέβεται τα όρια του Google API (10 requests/sec)
- ✅ **Progress Tracking** - Δείχνει πρόοδο και αποθηκεύει κάθε 5 τοποθεσίες
- ✅ **Δεν Αντικαθιστά** - Δεν πειράζει τοποθεσίες που έχουν ήδη συντεταγμένες

## Παράδειγμα Output

```
🚀 Starting geocoding process...

📂 Loaded existing geo-cache with 67 entries

📍 Extracting locations from incidents...
Found 67 unique locations

🔍 Locations needing geocoding: 59
✓ Already geocoded: 8

✅ Backup created: backups/geo-cache-2025-12-30T10-30-45.json

🌍 Starting geocoding for 59 locations...

[1/59] Geocoding: Σ.Σ.Δ. ΚΗΠΩΝ
  ✓ Found: Σιδηροδρομικός Σταθμός Κήπων, Ελλάδα
[2/59] Geocoding: ΤΕΛΩΝΕΙΟ ΞΑΝΘΗΣ (ΒΙ.ΠΕ) 1ο ΧΛΜ .Ε.Ο ΞΑΝΘΗΣ-ΚΑΒΑΛΑΣ
  ✓ Found: Τελωνείο Ξάνθης, Ελλάδα
...

==================================================
📊 GEOCODING SUMMARY
==================================================
✅ Successfully geocoded: 55
❌ Failed to geocode: 4
📁 Total entries in cache: 67
💾 Saved to: ./src/assets/geo-cache.json
==================================================
```

## Δομή Backups

Τα backups αποθηκεύονται στον φάκελο `backups/` με το format:
```
backups/
  geo-cache-2025-12-30T10-30-45.json
  geo-cache-2025-12-30T14-15-22.json
  ...
```

## Κόστος Google API

Το Google Geocoding API έχει τα εξής όρια:
- **Δωρεάν**: $200 credit/μήνα (~40,000 requests)
- **Κόστος**: $5 per 1,000 requests μετά το δωρεάν όριο

Για ~67 τοποθεσίες, το κόστος είναι **~$0.34** (εντελώς μέσα στο δωρεάν όριο).

## Troubleshooting

### Error: GOOGLE_MAPS_KEY environment variable not set
Βεβαιώσου ότι έχεις ορίσει το environment variable σωστά (δες παραπάνω).

### No results found for location
Μερικές τοποθεσίες μπορεί να μην βρεθούν αυτόματα. Σε αυτή την περίπτωση:
1. Το script θα δημιουργήσει entry με `lat: null, lng: null`
2. Μπορείς να τα προσθέσεις manually στο `geo-cache.json`

### HTTP 403/429 από Google
- **403**: Το API key δεν έχει πρόσβαση στο Geocoding API
- **429**: Ξεπέρασες το rate limit (το script το χειρίζεται αυτόματα)

## Σημειώσεις

- Το script **δεν διαγράφει** ποτέ υπάρχουσες συντεταγμένες
- Μπορείς να το τρέξεις πολλές φορές με ασφάλεια
- Κρατάει όλα τα backups - μπορείς να τα διαγράψεις manually αν θες
