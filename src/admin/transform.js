// Converts between what the admin form edits (text, one value per line) and what is stored in Firestore
// (arrays, numbers, nested lists).

export const linesToText = (value) =>
  Array.isArray(value) ? value.join("\n") : (value ?? "");
export const textToLines = (text = "") =>
  String(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

function itemToForm(itemFields, item = {}) {
  const out = {};
  for (const f of itemFields)
    out[f.name] =
      f.type === "lines" ? linesToText(item[f.name]) : (item[f.name] ?? "");
  return out;
}

function itemToPayload(itemFields, item = {}) {
  const out = {};
  for (const f of itemFields) {
    const value = item[f.name];
    out[f.name] =
      f.type === "lines"
        ? textToLines(value)
        : typeof value === "string"
          ? value.trim()
          : (value ?? "");
  }
  return out;
}

const hasContent = (item) =>
  Object.values(item).some((v) =>
    Array.isArray(v) ? v.length > 0 : v !== "" && v != null,
  );

// Empty form values for a new item.
export function blankForm(fields) {
  const values = { status: "draft" };
  for (const f of fields) values[f.name] = f.type === "repeater" ? [] : "";
  return values;
}

// An empty entry for a repeater (for example, a new semester).
export function blankItem(itemFields) {
  const item = {};
  for (const f of itemFields) item[f.name] = "";
  return item;
}

// Stored document -> form values.
export function toFormValues(fields, data = {}) {
  const out = { status: data.status ?? "draft" };
  for (const f of fields) {
    const value = data[f.name];
    if (f.type === "repeater")
      out[f.name] = (Array.isArray(value) ? value : []).map((item) =>
        itemToForm(f.itemFields, item),
      );
    else if (f.type === "lines") out[f.name] = linesToText(value);
    else out[f.name] = value ?? "";
  }
  return out;
}

// Form values -> data to store.
export function toPayload(fields, values) {
  const out = {};
  for (const f of fields) {
    const value = values[f.name];
    if (f.type === "repeater")
      out[f.name] = (value ?? [])
        .map((item) => itemToPayload(f.itemFields, item))
        .filter(hasContent);
    else if (f.type === "lines") out[f.name] = textToLines(value);
    else if (f.type === "number")
      out[f.name] = value === "" || value == null ? null : Number(value);
    else out[f.name] = typeof value === "string" ? value.trim() : (value ?? "");
  }
  return out;
}
