import { useText } from '../components/common/SettingsContext';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import SEO from '../components/common/SEO';
import useAuth from '../hooks/useAuth';
import useCourses from '../hooks/useCourses';
import { signOutUser } from '../firebase/auth';
import { firebaseReady } from '../firebase/config';
import { registerSchema } from '../student/registerSchema';
import { registerStudent, registerErrorMessage } from '../services/students';

const initialValues = {
  fullName: '', email: '', phone: '', enrolmentNumber: '', courseId: '', year: '', password: '', confirmPassword: '',
};

// Student sign-up. Creates the login and a profile that waits for approval in the admin panel.
export default function Register() {
  const t = useText();
  const { loading, user, isStudent, isPending } = useAuth();
  const courses = useCourses();
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Signed-in students see a card instead of being redirected, so the page is always visible.
  if (!loading && user && isStudent) {
    return (
      <div className="auth-page">
        <SEO title="Create a student account" path="/register" noindex />
        <div className="glass auth-card">
          <span className="eyebrow">Sarvodaya College</span>
          <h1>{t('register.already.title')}</h1>
          <p>Signed in as <strong>{user.email}</strong>.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/programs">Go to courses</Link>
          </div>
          <button className="link-btn" onClick={signOutUser}>Sign out</button>
        </div>
      </div>
    );
  }

  if (submitted || (!loading && user && isPending)) {
    return (
      <div className="auth-page">
        <SEO title="Create a student account" path="/register" noindex />
        <div className="glass auth-card">
          <span className="eyebrow">Sarvodaya College</span>
          <h1>{t('register.thanks')}</h1>
          <p>{t('register.waiting')}</p>
          <p>{t('register.signinAgain')}</p>
          <button className="btn btn-ghost" onClick={signOutUser}>Sign out</button>
          <Link className="card-link" to="/">← Back to the college website</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page register">
      <SEO title="Create a student account" path="/register" noindex />
      <div className="glass auth-card register-card">
        <span className="eyebrow">Sarvodaya College</span>
        <h1>{t('register.title')}</h1>
        <p>{t('register.intro')}</p>

        {!firebaseReady ? (
          <p className="form-status err">{t('register.notAvailable')}</p>
        ) : (
          <Formik
            initialValues={initialValues}
            validationSchema={registerSchema}
            onSubmit={async (values, { setSubmitting }) => {
              setError('');
              try {
                await registerStudent(values);
                setSubmitted(true);
              } catch (err) {
                setError(registerErrorMessage(err));
              }
              setSubmitting(false);
            }}
          >
            {({ isSubmitting }) => (
              <Form className="form" noValidate>
                <Input name="fullName" label={t('register.label.name')} autoComplete="name" />
                <Input name="email" label={t('register.label.email')} type="email" autoComplete="email" />
                <Input name="phone" label={t('register.label.phone')} type="tel" autoComplete="tel" />
                <Input name="enrolmentNumber" label={t('register.label.enrolment')} />
                <div className="field">
                  <label htmlFor="courseId">{t('register.label.course')}</label>
                  <Field as="select" id="courseId" name="courseId">
                    <option value="">{t('register.chooseCourse')}</option>
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </Field>
                  <ErrorMessage name="courseId" component="div" className="field-error" />
                </div>
                <Input name="year" label={t('register.label.year')} inputMode="numeric" />
                <Input name="password" label={t('register.label.password')} type="password" autoComplete="new-password" />
                <Input name="confirmPassword" label={t('register.label.confirm')} type="password" autoComplete="new-password" />
                {error && <p role="alert" className="form-status err">{error}</p>}
                <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating account…' : 'Create account'}
                </button>
              </Form>
            )}
          </Formik>
        )}

        <p className="muted-note">{t('register.already')} <Link className="card-link" to="/login">{t('register.signin')}</Link></p>
      </div>
    </div>
  );
}

function Input({ name, label, type = 'text', ...rest }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <Field id={name} name={name} type={type} {...rest} />
      <ErrorMessage name={name} component="div" className="field-error" />
    </div>
  );
}
