import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { PageHero, GlassCard } from '../components/common/UI';
import Reveal from '../components/motion/Reveal';
import { useSettings } from '../components/common/SettingsContext';

const schema = Yup.object({
  name: Yup.string().trim().min(2, 'Please enter your name').required('Name is required'),
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  phone: Yup.string().matches(/^[0-9+\-\s]{7,15}$/, 'Enter a valid phone number').optional(),
  message: Yup.string().trim().min(10, 'Please write at least 10 characters').required('Message is required'),
});

export default function Contact() {
  const settings = useSettings();
  return (
    <>
      <PageHero eyebrow="Contact" title="Send us an enquiry" subtitle="Tell us what you would like to know and our office will respond." />
      <section className="container section" style={{ paddingTop: 16 }}>
        <div className="split">
          <Reveal>
            <GlassCard>
              <h3>Reach the college</h3>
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
                    setStatus({ ok: true, msg: 'Thank you. Your enquiry has been received.' });
                  } catch {
                    setStatus({ ok: false, msg: 'Something went wrong. Please try again.' });
                  }
                }}
              >
                {({ isSubmitting, status }) => (
                  <Form className="form" noValidate>
                    <Input name="name" label="Full name" />
                    <Input name="email" label="Email" type="email" />
                    <Input name="phone" label="Phone (optional)" type="tel" />
                    <div className="field">
                      <label htmlFor="message">Message</label>
                      <Field as="textarea" id="message" name="message" />
                      <ErrorMessage name="message" component="div" className="field-error" />
                    </div>
                    <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Sending…' : 'Send enquiry'}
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
