import { useText } from '../components/common/SettingsContext';
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import SEO from '../components/common/SEO';
import useAuth from '../hooks/useAuth';
import useCourses from '../hooks/useCourses';
import { fetchDocument } from '../services/content';
import { updateOwnProfile } from '../services/students';
import { signOutUser } from '../firebase/auth';
import { profileSchema } from '../student/profileSchema';
import { GlassCard, PageHero } from '../components/common/UI';
import { formatDate } from '../components/content/ContentCard';

// A signed-in student's own details. They can change their name, phone, enrolment, course and year.
export default function StudentProfile() {
  const t = useText();
  const { loading, user, isStudent, isAdmin } = useAuth();
  const courses = useCourses();
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchDocument('students', user.uid).then((data) => { if (active) setProfile(data ?? false); });
    return () => { active = false; };
  }, [user]);

  if (loading) return <p className="container section">Loading…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: '/profile' }} />;
  if (!isStudent && !isAdmin) {
    return (
      <section className="container section">
        <SEO title="My profile" path="/profile" noindex />
        <GlassCard>
          <h1 style={{ fontSize: '1.5rem' }}>{t('profile.unavailable.title')}</h1>
          <p>{t('profile.unavailable.text')}</p>
        </GlassCard>
      </section>
    );
  }
  if (profile === null) return <p className="container section">Loading…</p>;

  const initial = {
    title: profile?.title ?? '',
    phone: profile?.phone ?? '',
    enrolmentNumber: profile?.enrolmentNumber ?? '',
    courseId: profile?.courseId ?? '',
    year: profile?.year ?? '',
  };

  return (
    <>
      <SEO title="My profile" path="/profile" noindex />
      <PageHero eyebrow={t('profile.eyebrow')} title={t('profile.title')} subtitle={t('profile.subtitle')} />
      <section className="container section" style={{ paddingTop: 16 }}>
        <div className="split" style={{ alignItems: 'start' }}>
          <GlassCard>
            <h2 className="card-title">{t('profile.details')}</h2>
            <dl className="meta-list">
              <div><dt>{t('profile.dl.email')}</dt><dd>{user.email}</dd></div>
              <div><dt>{t('profile.dl.access')}</dt><dd>{profile ? (profile.access === 'approved' ? 'Approved' : profile.access) : '–'}</dd></div>
              <div><dt>{t('profile.dl.registered')}</dt><dd>{formatDate(profile?.createdAt) ?? '–'}</dd></div>
            </dl>
            <button className="btn btn-ghost" style={{ marginTop: 18 }} onClick={() => signOutUser()}>Sign out</button>
          </GlassCard>

          <GlassCard>
            <h2 className="card-title">{t('profile.edit')}</h2>
            <Formik
              initialValues={initial}
              validationSchema={profileSchema}
              enableReinitialize
              onSubmit={async (values, { setSubmitting }) => {
                setMessage('');
                try {
                  await updateOwnProfile(user.uid, values);
                  setMessage('Your details have been saved.');
                } catch {
                  setMessage('Could not save your details. Please try again.');
                }
                setSubmitting(false);
              }}
            >
              {({ isSubmitting }) => (
                <Form className="form" noValidate>
                  <Input name="title" label={t('register.label.name')} />
                  <Input name="phone" label={t('register.label.phone')} type="tel" />
                  <Input name="enrolmentNumber" label={t('register.label.enrolment')} />
                  <div className="field">
                    <label htmlFor="courseId">{t('register.label.course')}</label>
                    <Field as="select" id="courseId" name="courseId">
                      <option value="">{t('register.chooseCourse')}</option>
                      {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </Field>
                    <ErrorMessage name="courseId" component="div" className="field-error" />
                  </div>
                  <Input name="year" label={t('profile.label.year')} inputMode="numeric" />
                  {message && <p role="status" className="form-status">{message}</p>}
                  <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? t('profile.saving') : t('profile.save')}
                  </button>
                </Form>
              )}
            </Formik>
          </GlassCard>
        </div>
        <p className="muted-note" style={{ marginTop: 20 }}><Link className="card-link" to="/programs">← Back to courses</Link></p>
      </section>
    </>
  );
}

function Input({ name, label, ...rest }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <Field id={name} name={name} {...rest} />
      <ErrorMessage name={name} component="div" className="field-error" />
    </div>
  );
}
