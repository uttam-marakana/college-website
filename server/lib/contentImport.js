// Turns the college's spreadsheets (CSV) into content records. Pure functions, so they can be tested without Firebase.
// Rows are imported as drafts unless the import is run with --publish and the row says "published".

export const COLLECTIONS = {
  faculty: { columns: ['title', 'designation', 'qualification', 'summary', 'body', 'status'], dates: [] },
  notices: { columns: ['title', 'summary', 'body', 'priority', 'popup', 'status'], dates: [] },
  events: { columns: ['title', 'eventDate', 'location', 'summary', 'body', 'status'], dates: ['eventDate'] },
  research: { columns: ['title', 'summary', 'body', 'status'], dates: [] },
  alumni: { columns: ['title', 'batch', 'summary', 'body', 'status'], dates: [] },
  careers: { columns: ['title', 'type', 'deadline', 'summary', 'body', 'status'], dates: ['deadline'] },
};

// Splits CSV text into rows of cells. Handles quoted cells, commas and line breaks inside quotes.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const input = String(text).replace(/^\uFEFF/, '');
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"' && input[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      row.push(cell); cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && input[i + 1] === '\n') i += 1;
      row.push(cell); cell = '';
      rows.push(row); row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

export function slugify(text) {
  return String(text).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item';
}

const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

// Checks every row and returns the valid records and the problems, with the spreadsheet line number for each problem.
export function prepareRecords(collection, csvText, { publish = false } = {}) {
  const spec = COLLECTIONS[collection];
  if (!spec) return { records: [], errors: [{ line: 0, message: `Unknown collection "${collection}".` }] };

  const [header, ...body] = parseCsv(csvText);
  const missing = spec.columns.filter((c) => !(header ?? []).map((h) => h.trim()).includes(c));
  if (missing.length) return { records: [], errors: [{ line: 1, message: `Missing column(s): ${missing.join(', ')}.` }] };
  const index = Object.fromEntries(header.map((h, i) => [h.trim(), i]));

  const records = [];
  const errors = [];
  body.forEach((cells, n) => {
    const line = n + 2;
    const get = (name) => (cells[index[name]] ?? '').trim();
    const title = get('title');
    if (!title) { errors.push({ line, message: 'Title is required.' }); return; }

    const data = { title, status: publish && get('status') === 'published' ? 'published' : 'draft' };
    for (const col of spec.columns) {
      if (col === 'title' || col === 'status') continue;
      const value = get(col);
      if (spec.dates.includes(col) && value && !isDate(value)) { errors.push({ line, message: `${col} must be a date like 2027-01-15.` }); return; }
      if (col === 'priority') {
        const n2 = value === '' ? 0 : Number(value);
        if (!Number.isInteger(n2) || n2 < 0 || n2 > 100) { errors.push({ line, message: 'Priority must be a whole number from 0 to 100.' }); return; }
        data.priority = n2;
      } else if (col === 'popup') {
        data.popup = value === 'popup' ? 'popup' : 'none';
      } else if (value) {
        data[col] = value;
      }
    }
    records.push({ id: `${slugify(title)}-${line}`, data });
  });
  return { records, errors };
}

export function headerLine(collection) {
  return COLLECTIONS[collection].columns.join(',');
}
