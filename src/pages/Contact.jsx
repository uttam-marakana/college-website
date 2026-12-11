import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { PageHero, GlassCard } from '../components/common/UI';
import Reveal from '../components/motion/Reveal';
import { useSettings, useText } from '../components/common/SettingsContext';

const schema = Yup.object({
  name: Yup.string().trim().min(2, 'Please enter your name').required('Name is required'),
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  phone: Yup.string().matches(/^[0-9+\-\s]{7,15}$/, 'Enter a valid phone number').optional(),
  message: Yup.string().trim().min(10, 'Please write at least 10 characters').required('Message is required'),
});

export default function Contact() {
  const settings = useSettings();
  const t = useText();
  return (
    <>
      <PageHero eyebrow={t('contact.eyebrow')} title={t('contact.title')} subtitle={t('contact.subtitle')} />
      <section className="container section" style={{ paddingTop: 16 }}>
        <div className="split">
          <Reveal>
            <GlassCard>
              <h2 className="card-title">{t('contact.reach')}</h2>
              <p>Phone: {settings.phone}</p>
              <p>Mobile: {settings.mobile}</p>
              <p>Email: {settings.email}</p>
              <p style={{ margin: 0 }}>Address: {settings.address}</p>
            </GlassCard>
          </Reveal>
          <Reveal delay={0.05}>
            <iframe
              className="map-frame"
              title="Map showing Sarvodaya College, Rājkot"
              src={settings.mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </Reveal>
          <Reveal delay={0.1}>
            <GlassCard>
              <Formik
                initialValues={{ name: '', email: '', phone: '', message: '' }}
                validationSchema={schema}
                onSubmit={async (values, { resetForm, setStatus }) => {
                  if (!db) {
                    setStatus({ ok: false, msg: 'Enquiries are not available right now. Please try again later.' });
                    return;
                  }
                  try {
                    await addDoc(collection(db, 'enquiries'), {
                      ...values,
                      status: 'new',
                      createdAt: serverTimestamp(),
                    });
                    resetForm();
                    setStatus({ ok: true, msg: t('contact.success') });
                  } catch {
                    setStatus({ ok: false, msg: t('contact.error') });
                  }
                }}
              >
                {({ isSubmitting, status }) => (
                  <Form className="form" noValidate>
                    <Input name="name" label={t('contact.label.name')} />
                    <Input name="email" label={t('contact.label.email')} type="email" />
                    <Input name="phone" label={t('contact.label.phone')} type="tel" />
                    <div className="field">
                      <label htmlFor="message">{t('contact.label.message')}</label>
                      <Field as="textarea" id="message" name="message" />
                      <ErrorMessage name="message" component="div" className="field-error" />
                    </div>
                    <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Sending…' : t('contact.send')}
                    </button>
                    {status && (
                      <p role="status" className={`form-status ${status.ok ? 'ok' : 'err'}`}>{status.msg}</p>
                    )}
                  </Form>
                )}
              </Formik>
            </GlassCard>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function Input({ name, label, type = 'text' }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <Field id={name} name={name} type={type} />
      <ErrorMessage name={name} component="div" className="field-error" />
    </div>
  );
}
