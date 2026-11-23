import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.join(__dirname, '..');
const PUBLIC_MODULES_DIR = path.join(PROJECT_ROOT, 'public/modules');
const LOG_FILE = path.join(PROJECT_ROOT, 'repoman-audit.log');

function logAudit(message) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] [PWA-MOVER]: ${message}\n`;
  console.log(logEntry.trim());
  try {
    fs.appendFileSync(LOG_FILE, logEntry);
  } catch (e) {}
}

function copyRecursiveSync(src, dest) {
  const stats = fs.statSync(src);
  if (stats.isDirectory()) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    fs.readdirSync(src).forEach((childItemName) => {
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

function scanAndMove() {
  logAudit('Initiating auto-move scan across workspace for PWA modules...');
  if (!fs.existsSync(PUBLIC_MODULES_DIR)) {
    fs.mkdirSync(PUBLIC_MODULES_DIR, { recursive: true });
  }

  const items = fs.readdirSync(PROJECT_ROOT, { withFileTypes: true });
  let movedCount = 0;

  items.forEach((item) => {
    if (item.isDirectory()) {
      const dirPath = path.join(PROJECT_ROOT, item.name);
      if (['node_modules', 'public', '.git', 'scripts', 'downloads', 'tools'].includes(item.name)) {
        return;
      }

      const manifestPath = path.join(dirPath, 'manifest.json');
      if (fs.existsSync(manifestPath)) {
        const destPath = path.join(PUBLIC_MODULES_DIR, item.name);
        logAudit(`Found PWA module: ${item.name} -> Moving/Syncing to public/modules/${item.name}`);
        copyRecursiveSync(dirPath, destPath);
        movedCount++;
      }
    }
  });

  logAudit(`Auto-move complete. Synchronized ${movedCount} PWA modules into public/modules/`);
}

scanAndMove();
