import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODULES_DIR = path.join(__dirname, '../public/modules');
const LOG_FILE = path.join(__dirname, '../repoman-audit.log');

function logAudit(message) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] [PWA-SCANNER]: ${message}\n`;
  console.log(logEntry.trim());
  try {
    fs.appendFileSync(LOG_FILE, logEntry);
  } catch (e) {}
}

function scanModules() {
  logAudit('Initiating scan across PWA module registry...');
  if (!fs.existsSync(MODULES_DIR)) {
    logAudit('Modules directory not found. Creating default structure.');
    fs.mkdirSync(MODULES_DIR, { recursive: true });
    return;
  }

  const entries = fs.readdirSync(MODULES_DIR, { withFileTypes: true });
  let validCount = 0;
  let flaggedCount = 0;

  entries.forEach((entry) => {
    if (entry.isDirectory()) {
      const manifestPath = path.join(MODULES_DIR, entry.name, 'manifest.json');
      if (fs.existsSync(manifestPath)) {
        try {
          const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
          if (manifest.name && manifest.start_url) {
            logAudit(`[OK] Module verified: ${entry.name} (${manifest.name})`);
            validCount++;
          } else {
            logAudit(`[WARNING] Module missing required manifest fields: ${entry.name}`);
            flaggedCount++;
          }
        } catch (e) {
          logAudit(`[ERROR] Invalid JSON in manifest for module: ${entry.name}`);
          flaggedCount++;
        }
      } else {
        logAudit(`[MISSING] Manifest missing for module directory: ${entry.name}`);
        flaggedCount++;
      }
    }
  });

  logAudit(`Scan complete. Valid PWAs: ${validCount} | Flagged/Unconfigured: ${flaggedCount}`);
}

scanModules();
