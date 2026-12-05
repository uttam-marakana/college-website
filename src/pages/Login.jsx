import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import SEO from '../components/common/SEO';
import useAuth from '../hooks/useAuth';
import { signIn, signOutUser } from '../firebase/auth';
import { firebaseReady } from '../firebase/config';

const schema = Yup.object({
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  password: Yup.string().required('Password is required'),
});

// Student sign-in. Visiting this page never redirects by itself: someone who is already signed in
// sees a card with their options. After signing in here, they are taken to the page they came from.
export default function Login() {
  const { loading, user, isStudent, isPending, isAdmin } = useAuth();
  const location = useLocation();
  const [params] = useSearchParams();
  const timedOut = params.get('reason') === 'timeout';
  const navigate = useNavigate();
  const next = location.state?.from ?? '/programs';
  const [error, setError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // After the person signs in on this page, continue once their access is known.
  useEffect(() => {
    if (signingIn && !loading && user && isStudent) navigate(next, { replace: true });
  }, [signingIn, loading, user, isStudent, next, navigate]);

  const frame = (children) => (
    <div className="auth-page">
      <SEO title="Student sign in" path="/login" noindex />
      <div className="glass auth-card">
        <span className="eyebrow">Sarvodaya College</span>
        {children}
      </div>
    </div>
  );

  if (loading) {
    return frame(<><h1>Student sign in</h1><p>Checking your account…</p></>);
  }

  if (user && isStudent) {
    return frame(
      <>
        <h1>You are signed in</h1>
        <p>Signed in as <strong>{user.email}</strong>.</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to={next}>Continue</Link>
          {isAdmin && <Link className="btn btn-ghost" to="/admin">Admin panel</Link>}
        </div>
        <button className="link-btn" onClick={signOutUser}>Sign out</button>
      </>,
    );
  }

  return frame(
    <>
      <h1>Student sign in</h1>
      <p>Sign in with your college account to view study material.</p>

      {!firebaseReady ? (
        <p className="form-status err">Sign-in is not configured yet. Please try again later.</p>
      ) : (
        <Formik
          initialValues={{ email: '', password: '', remember: true }}
          validationSchema={schema}
          onSubmit={async (values, { setSubmitting }) => {
            setError('');
            setSigningIn(true);
            try {
              await signIn(values.email, values.password, { remember: values.remember });
            } catch {
              setSigningIn(false);
              setError('Sign-in failed. Check your email and password.');
            }
            setSubmitting(false);
          }}
        >
          {({ isSubmitting }) => (
            <Form className="form" noValidate>
              <div className="field">
                <label htmlFor="email">Email</label>
                <Field id="email" name="email" type="email" autoComplete="username" />
                <ErrorMessage name="email" component="div" className="field-error" />
              </div>
              <div className="field">
                <label htmlFor="password">Password</label>
                <Field id="password" name="password" type="password" autoComplete="current-password" />
                <ErrorMessage name="password" component="div" className="field-error" />
              </div>
              {timedOut && <p className="signin-notice">You were signed out after a period of inactivity. Please sign in again.</p>}
                {error && <p role="alert" className="form-status err">{error}</p>}
              {user && isPending && (
                <p role="alert" className="form-status err">
                  Your account is waiting for approval. The college office will confirm your access.{' '}
                  <button type="button" className="link-btn" onClick={signOutUser}>Sign out</button>
                </p>
              )}
              {user && !isStudent && !isPending && (
                <p role="alert" className="form-status err">
                  This account is not enabled for student material.{' '}
                  <button type="button" className="link-btn" onClick={signOutUser}>Sign out</button>
                </p>
              )}
              <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </button>
            </Form>
          )}
        </Formik>
      )}

      <p className="muted-note">New student? <Link className="card-link" to="/register">Create an account</Link></p>
      <Link className="card-link" to="/programs">← Back to courses</Link>
    </>,
  );
}
