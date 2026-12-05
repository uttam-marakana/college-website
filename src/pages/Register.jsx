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
          <h1>You already have an account</h1>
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
          <h1>Thank you for registering</h1>
          <p>Your account is waiting for approval. The college office will confirm your access to study material, usually within a few working days.</p>
          <p>You can sign in again once you have been approved.</p>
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
        <h1>Create a student account</h1>
        <p>Register to access study material. Your account is checked by the college office before access is given.</p>

        {!firebaseReady ? (
          <p className="form-status err">Registration is not available right now. Please try again later.</p>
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
                <Input name="fullName" label="Full name" autoComplete="name" />
                <Input name="email" label="Email" type="email" autoComplete="email" />
                <Input name="phone" label="Phone" type="tel" autoComplete="tel" />
                <Input name="enrolmentNumber" label="Enrolment number" />
                <div className="field">
                  <label htmlFor="courseId">Course</label>
                  <Field as="select" id="courseId" name="courseId">
                    <option value="">Choose your course…</option>
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </Field>
                  <ErrorMessage name="courseId" component="div" className="field-error" />
                </div>
                <Input name="year" label="Year you joined (e.g. 2026)" inputMode="numeric" />
                <Input name="password" label="Password (at least 8 characters)" type="password" autoComplete="new-password" />
                <Input name="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" />
                {error && <p role="alert" className="form-status err">{error}</p>}
                <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating account…' : 'Create account'}
                </button>
              </Form>
            )}
          </Formik>
        )}

        <p className="muted-note">Already registered? <Link className="card-link" to="/login">Sign in</Link></p>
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
