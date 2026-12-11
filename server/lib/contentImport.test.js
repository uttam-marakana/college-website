import { describe, it, expect } from 'vitest';
import { parseCsv, prepareRecords, slugify } from './contentImport';

describe('reading a spreadsheet', () => {
  it('keeps commas and line breaks inside quoted cells', () => {
    expect(parseCsv('a,b\n"one, two","line\nbreak"')).toEqual([['a', 'b'], ['one, two', 'line\nbreak']]);
  });
  it('reads doubled quotes as a quote', () => {
    expect(parseCsv('a\n"say ""hi"""')).toEqual([['a'], ['say "hi"']]);
  });
  it('skips blank lines', () => {
    expect(parseCsv('a\n\n1\n')).toEqual([['a'], ['1']]);
  });
});

describe('preparing records', () => {
  const faculty = 'title,designation,qualification,summary,body,status\nDr Meera Shah,Professor,PhD,Head of IT,Teaches databases,published\n';

  it('makes a draft by default, even when the row says published', () => {
    const { records, errors } = prepareRecords('faculty', faculty);
    expect(errors).toEqual([]);
    expect(records[0].data.status).toBe('draft');
    expect(records[0].data.designation).toBe('Professor');
  });
  it('publishes only with the publish option', () => {
    const { records } = prepareRecords('faculty', faculty, { publish: true });
    expect(records[0].data.status).toBe('published');
  });
  it('reports a missing title with its line number', () => {
    const { errors } = prepareRecords('notices', 'title,summary,body,priority,popup,status\n,hello,,1,popup,\n');
    expect(errors).toEqual([{ line: 2, message: 'Title is required.' }]);
  });
  it('rejects a date that is not YYYY-MM-DD', () => {
    const { errors } = prepareRecords('events', 'title,eventDate,location,summary,body,status\nFest,15/01/2027,Hall,,,\n');
    expect(errors[0].message).toMatch(/eventDate/);
  });
  it('rejects a priority outside 0 to 100', () => {
    const { errors } = prepareRecords('notices', 'title,summary,body,priority,popup,status\nX,,,500,popup,\n');
    expect(errors[0].message).toMatch(/Priority/);
  });
  it('defaults the pop-up to none', () => {
    const { records } = prepareRecords('notices', 'title,summary,body,priority,popup,status\nX,,,,,\n');
    expect(records[0].data.popup).toBe('none');
  });
  it('reports missing columns before reading rows', () => {
    const { errors, records } = prepareRecords('faculty', 'title,designation\nA,B\n');
    expect(records).toEqual([]);
    expect(errors[0].message).toMatch(/Missing column/);
  });
  it('rejects an unknown collection', () => {
    expect(prepareRecords('nope', 'title\nA\n').errors[0].message).toMatch(/Unknown/);
  });
  it('gives every record its own id', () => {
    const { records } = prepareRecords('research', 'title,summary,body,status\nSame,,,\nSame,,,\n');
    expect(new Set(records.map((r) => r.id)).size).toBe(2);
  });
});

describe('slugs', () => {
  it('makes a web-safe slug', () => expect(slugify('Dr. Meera  Shah!')).toBe('dr-meera-shah'));
});
