import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { all } from '../src/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const exportDir = path.join(__dirname, '..', 'export');
const exportPath = path.join(exportDir, 'expenses.json');

const runExport = async () => {
  try {
    const rows = await all('SELECT * FROM expenses ORDER BY date DESC, id DESC');
    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir, { recursive: true });
    }
    fs.writeFileSync(exportPath, JSON.stringify(rows, null, 2));
    console.log(`Exported ${rows.length} expenses to ${exportPath}`);
  } catch (err) {
    console.error('Export failed:', err.message);
    process.exit(1);
  }
};

runExport();
