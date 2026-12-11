import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage, getIn, useFormikContext } from 'formik';
import { collections, buildSchema, IMAGE_TYPES, PDF_TYPES, MAX_UPLOAD_BYTES } from '../../admin/schemas';
import { mergeDefaults } from '../../config/mergeDefaults';
import { blankForm, blankItem, toFormValues, toPayload } from '../../admin/transform';
import { getAdmin, listAdmin, saveItem } from '../../services/admin';
import { uploadFile } from '../../services/files';
import { affectsPublicSite, scheduleRebuild } from '../../services/rebuild';
import { departments as builtInDepartments, programs as builtInPrograms } from '../../data/academics';
import RichText from '../../components/common/RichText';
import { storedFilesOf } from '../../services/fileRefs';
import { deleteStoredFiles } from '../../services/files';
import { sanitizeRich, toDisplayHtml } from '../../utils/richText';

export default function AdminEdit() {
  const { collection: name, id } = useParams();
  const navigate = useNavigate();
  const cfg = collections[name];
  const isNew = id === 'new';
  const isKeyed = Boolean(cfg?.keyed || cfg?.singleton);
  const hideStatus = isKeyed || Boolean(cfg?.noStatus);
  const [optionSets, setOptionSets] = useState({});
  const [initial, setInitial] = useState(null);
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  // The record as it was loaded, so files it no longer uses can be removed after saving.
  const original = useRef(null);

  // Dropdowns whose options come from Firestore (for example, a course's department).
  useEffect(() => {
    if (!cfg) return undefined;
    let active = true;
    const sources = cfg.fields.filter((f) => f.optionsFrom);
    Promise.all(sources.map(async (f) => {
      const docs = await listAdmin(f.optionsFrom, 'updatedAt').catch(() => []);
      const builtIn = f.optionsFrom === 'programs' ? builtInPrograms : builtInDepartments;
      const list = docs.length
        ? docs.map((d) => ({ value: d.id, label: d.title, semesters: d.semesters ?? [] }))
        : builtIn.map((d) => ({ value: d.id, label: d.title, semesters: d.semesters ?? [] }));
      return [f.name, list];
    })).then((entries) => { if (active) setOptionSets(Object.fromEntries(entries)); });
    return () => { active = false; };
  }, [cfg]);

  useEffect(() => {
    if (!cfg) return;
    if (isNew) {
      setInitial(blankForm(cfg.fields));
      return;
    }
    getAdmin(name, id)
      .then((data) => {
        original.current = data ?? null;
        // Keyed documents (site settings, page text) open pre-filled with the current values.
        if (isKeyed) {
          const defaults = cfg.defaultsFor?.(id);
          if (!defaults) setInitial(false);
          else setInitial(toFormValues(cfg.fields, mergeDefaults(data, defaults)));
        } else if (data) {
          setInitial({ ...toFormValues(cfg.fields, data), publishedAt: data.publishedAt });
        } else {
          setInitial(false);
        }
      })
      .catch(() => setInitial(false));
  }, [name, id, cfg, isNew]);

  if (!cfg) return <Navigate to="/admin" replace />;
  if (initial === false) {
    return <p>Item not found. <Link to={`/admin/${name}`}>Back to the list</Link></p>;
  }
  if (!initial) return <p>Loading…</p>;

  return (
    <>
      <div className="admin-head">
        <h1>
          {cfg.singleton ? cfg.label
            : cfg.keyed ? (cfg.keys.find((k) => k.id === id)?.label ?? 'Page text')
            : isNew ? `New ${cfg.label.toLowerCase().replace(/s$/, '')}` : 'Edit item'}
        </h1>
        {!cfg.singleton && <Link to={`/admin/${name}`}>← Back to the list</Link>}
      </div>
      <Formik
        initialValues={initial}
        validationSchema={buildSchema(cfg.fields, { withStatus: !hideStatus })}
        onSubmit={async (values, { setSubmitting }) => {
          setError('');
          try {
            const extra = values.publishedAt ? { publishedAt: values.publishedAt } : {};
            const payload = {
              ...toPayload(cfg.fields, values),
              ...(hideStatus ? {} : { status: values.status }),
              ...extra,
            };
            await saveItem(name, isNew ? null : id, payload, { keyed: isKeyed });
            // A file that the record used to hold but no longer does (for example, a replaced PDF) is removed from storage.
            const kept = storedFilesOf(payload);
            const dropped = isNew ? [] : storedFilesOf(original.current ?? {}).filter(
              (old) => !kept.some((k) => k.kind === old.kind && k.value === old.value),
            );
            if (dropped.length) await deleteStoredFiles(dropped);
            if (affectsPublicSite(name)) scheduleRebuild();
            navigate(`/admin/${name}`);
          } catch (err) {
            setError(saveErrorMessage(err));
            setSubmitting(false);
          }
        }}
      >
        {({ isSubmitting, values }) => (
          <Form className="admin-form" noValidate>
            <div className="admin-preview-toggle">
              <button type="button" className="btn btn-ghost" aria-expanded={showPreview} onClick={() => setShowPreview((v) => !v)}>
                {showPreview ? 'Hide preview' : 'Show preview'}
              </button>
            </div>
            {showPreview && <DraftPreview values={values} />}
            {cfg.fields.map((f) => <FieldInput key={f.name} field={resolveField(f, optionSets, values)} />)}
            {!hideStatus && (
              <div className="field">
                <label htmlFor="status">Status</label>
                <Field as="select" id="status" name="status">
                  <option value="draft">Draft (hidden from the public site)</option>
                  <option value="published">Published</option>
                </Field>
                <ErrorMessage name="status" component="div" className="field-error" />
              </div>
            )}
            {error && <p role="alert" className="form-status err">{error}</p>}
            <div className="admin-actions">
              <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Save'}
              </button>
              <Link className="btn btn-ghost" to={`/admin/${name}`}>Cancel</Link>
            </div>
          </Form>
        )}
      </Formik>
    </>
  );
}

// Renders one field. `prefix` is used for fields inside a repeated entry, e.g. "semesters[0].".
function FieldInput({ field: f, prefix = '' }) {
  const name = `${prefix}${f.name}`;
  const id = `f-${name.replace(/[^a-zA-Z0-9]+/g, '-')}`;
  if (f.type === 'image' || f.type === 'file') return <UploadField field={f} />;
  if (f.type === 'repeater') return <RepeaterField field={f} />;
  if (f.type === 'richtext') return <RichTextField field={f} prefix={prefix} />;

  return (
    <div className="field">
      <label htmlFor={id}>{f.label}{f.required && ' *'}</label>
      {f.type === 'textarea' || f.type === 'lines' ? (
        <Field as="textarea" id={id} name={name} rows={f.type === 'lines' ? 4 : f.name === 'body' ? 10 : 3} />
      ) : f.type === 'select' ? (
        <Field as="select" id={id} name={name}>
          <option value="">Choose…</option>
          {f.options.map((o) => <option key={o} value={o}>{f.labels?.[o] ?? o}</option>)}
        </Field>
      ) : (
        <Field
          id={id}
          name={name}
          type={{ date: 'date', number: 'number', url: 'url' }[f.type] ?? 'text'}
          min={f.type === 'number' ? 0 : undefined}
          readOnly={f.readOnly}
        />
      )}
      {f.type === 'lines' && <small className="muted-note">One item per line.</small>}
      {f.semesterFor && !f.options?.length && <small className="muted-note">Choose a course first. Its semesters appear here.</small>}
      <ErrorMessage name={name} component="div" className="field-error" />
    </div>
  );
}

// A list of entries, each with its own fields (for example, semesters within a course).
function RepeaterField({ field: f }) {
  const { values, setFieldValue } = useFormikContext();
  const items = values[f.name] ?? [];
  const setItems = (next) => setFieldValue(f.name, next);

  return (
    <fieldset className="repeater">
      <legend>{f.label}</legend>
      {items.length === 0 && <p className="muted-note">None added yet.</p>}
      {items.map((_, i) => (
        <div key={i} className="repeater-item">
          <div className="repeater-head">
            <strong>Entry {i + 1}</strong>
            <button type="button" className="link-btn danger" onClick={() => setItems(items.filter((__, j) => j !== i))}>
              Remove
            </button>
          </div>
          {f.itemFields.map((sub) => (
            <FieldInput key={sub.name} field={sub} prefix={`${f.name}[${i}].`} />
          ))}
        </div>
      ))}
      <button type="button" className="btn btn-ghost" onClick={() => setItems([...items, blankItem(f.itemFields)])}>
        {f.addLabel ?? 'Add entry'}
      </button>
    </fieldset>
  );
}

// Uploads go to the folder set on the field (public/uploads by default). Type and size are checked before upload.
function UploadField({ field: f }) {
  const { values, setFieldValue } = useFormikContext();
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const allowed = f.type === 'image' ? IMAGE_TYPES : PDF_TYPES;
  const current = values[f.name];
  const id = `f-${f.name}`;
  const isPrivate = f.folder?.startsWith('private/');

  async function onPick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError('');
    if (!allowed.includes(file.type)) {
      setUploadError(f.type === 'image' ? 'Use a JPG, PNG or WebP image.' : 'Use a PDF file.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('Files must be 10 MB or smaller.');
      return;
    }
    setBusy(true);
    try {
      // Student-only files go to the private file store; public images and documents go to the public file store.
      const url = await uploadFile(f.folder ?? 'public/uploads', file);
      setFieldValue(f.name, url);
    } catch {
      setUploadError('Upload failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="field">
      <label htmlFor={id}>{f.label}{f.required && ' *'}</label>
      {current && f.type === 'image' && (
        <img className="upload-preview" src={current} alt={values.imageAlt || values.photoAlt || 'Current image'} />
      )}
      {current && f.type === 'file' && (
        isPrivate
          ? <span>Private file uploaded. Only students can open it.</span>
          : <a href={current} target="_blank" rel="noopener noreferrer">Current file</a>
      )}
      <input id={id} type="file" accept={allowed.join(',')} onChange={onPick} disabled={busy} />
      {current && (
        <button type="button" className="link-btn" onClick={() => setFieldValue(f.name, '')}>Remove</button>
      )}
      {busy && <span role="status">Uploading…</span>}
      {uploadError && <div role="alert" className="field-error">{uploadError}</div>}
      <ErrorMessage name={f.name} component="div" className="field-error" />
    </div>
  );
}

function saveErrorMessage(err) {
  if (err?.message === 'DUPLICATE_ID') {
    return 'A course with this name already exists. Open it from the list to edit it.';
  }
  if (err?.message === 'INVALID_ID') {
    return 'Enter a title that contains letters or numbers, so a web address can be created.';
  }
  return 'Could not save. Check your connection and permissions.';
}

// Fills a dropdown's options from the loaded list, when the field takes its options from Firestore.
function resolveField(f, optionSets, values = {}) {
  if (f.semesterFor) {
    // Semesters come from the chosen course, so a study item can only point at a real semester.
    const course = (optionSets[f.semesterFor] ?? []).find((c) => c.value === values[f.semesterFor]);
    const semesters = course?.semesters ?? [];
    return {
      ...f,
      options: semesters.map((s) => s.id),
      labels: Object.fromEntries(semesters.map((s) => [s.id, s.name ?? s.id])),
    };
  }
  if (!f.optionsFrom) return f;
  const list = optionSets[f.name] ?? [];
  return {
    ...f,
    options: list.map((o) => o.value),
    labels: Object.fromEntries(list.map((o) => [o.value, o.label])),
  };
}

// Formatting toolbar and editable area for long text. The saved value is cleaned HTML.
// Works inside repeating lists too: the full field name (including the list position) is used.
function RichTextField({ field: f, prefix = '' }) {
  const { values, setFieldValue } = useFormikContext();
  const name = `${prefix}${f.name}`;
  const id = `f-${name.replace(/[^a-zA-Z0-9]+/g, '-')}`;
  const value = getIn(values, name) ?? '';
  const editor = useRef(null);
  // The last value the editor produced or displayed. Used to tell an outside change (such as removing a list entry) from the editor's own edits.
  const lastShown = useRef(value);

  useEffect(() => {
    if (editor.current) {
      editor.current.innerHTML = toDisplayHtml(value);
      lastShown.current = value;
    }
  }, []);

  useEffect(() => {
    if (editor.current && document.activeElement !== editor.current && value !== lastShown.current) {
      editor.current.innerHTML = toDisplayHtml(value);
      lastShown.current = value;
    }
  }, [value]);

  function sync() {
    if (!editor.current) return;
    const html = sanitizeRich(editor.current.innerHTML);
    lastShown.current = html;
    setFieldValue(name, html);
  }

  function run(command, argument) {
    editor.current?.focus();
    document.execCommand(command, false, argument);
    sync();
  }

  function addLink() {
    const url = window.prompt('Web address, starting with https:// (or mailto:)');
    if (!url) return;
    if (!/^(https?:\/\/|mailto:)/i.test(url.trim())) {
      window.alert('The address must start with https:// or mailto:');
      return;
    }
    run('createLink', url.trim());
  }

  const tools = [
    { label: 'Bold', text: 'B', run: () => run('bold') },
    { label: 'Italic', text: 'I', run: () => run('italic') },
    { label: 'Underline', text: 'U', run: () => run('underline') },
    { label: 'Bulleted list', text: '• List', run: () => run('insertUnorderedList') },
    { label: 'Numbered list', text: '1. List', run: () => run('insertOrderedList') },
    { label: 'Add link', text: 'Link', run: addLink },
    { label: 'Remove formatting', text: 'Clear', run: () => run('removeFormat') },
  ];

  return (
    <div className="field">
      <label htmlFor={id}>{f.label}{f.required && ' *'}</label>
      <div className="rt-toolbar" role="toolbar" aria-label={`${f.label} formatting`}>
        {tools.map((t) => (
          <button key={t.label} type="button" aria-label={t.label} title={t.label} onMouseDown={(e) => e.preventDefault()} onClick={t.run}>
            {t.text}
          </button>
        ))}
      </div>
      <div
        id={id}
        ref={editor}
        className="rt-editor"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={f.label}
        onInput={sync}
        onBlur={sync}
        onPaste={(e) => {
          e.preventDefault();
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
          sync();
        }}
      />
      <small className="muted-note">Use the buttons to format text. Pasted text keeps no formatting from other sites.</small>
    </div>
  );
}

// What the item will look like on the public site. Shown only in the editor.
function DraftPreview({ values }) {
  const live = values.status === 'published';
  return (
    <aside className="draft-preview" aria-label="Preview">
      <p className="draft-badge">
        {live ? 'Preview: this item is published' : 'Preview: draft, not visible to the public yet'}
      </p>
      {values.imageUrl && <img className="upload-preview" src={values.imageUrl} alt={values.imageAlt || ''} />}
      <h2>{values.title || 'Untitled'}</h2>
      {values.eventDate && <p className="muted-note">{values.eventDate}</p>}
      {values.summary && <p className="lede">{values.summary}</p>}
      <RichText value={values.body} />
    </aside>
  );
}
