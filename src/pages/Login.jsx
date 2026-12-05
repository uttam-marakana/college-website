import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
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

// Student sign-in. Accounts are created by the college; there is no public sign-up.
export default function Login() {
  const { loading, user, isStudent, isPending } = useAuth();
  const location = useLocation();
  const [error, setError] = useState('');
  const next = location.state?.from ?? '/programs';

  if (!loading && user && isStudent) return <Navigate to={next} replace />;

  return (
    <main className="admin-login">
      <SEO title="Student sign in" path="/login" noindex />
      <div className="glass admin-login-card">
        <span className="eyebrow">Sarvodaya College</span>
        <h1>Student sign in</h1>
        <p>Sign in with your college account to view study material.</p>

        {!firebaseReady ? (
          <p className="form-status err">Sign-in is not configured yet. Please try again later.</p>
        ) : (
          <Formik
            initialValues={{ email: '', password: '' }}
            validationSchema={schema}
            onSubmit={async (values, { setSubmitting }) => {
              setError('');
              try {
                await signIn(values.email, values.password);
              } catch {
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
                {error && <p role="alert" className="form-status err">{error}</p>}
                {!loading && user && isPending && (
                  <p role="alert" className="form-status err">
                    Your account is waiting for approval. The college office will confirm your access.{' '}
                    <button type="button" className="link-btn" onClick={signOutUser}>Sign out</button>
                  </p>
                )}
                {!loading && user && !isStudent && !isPending && (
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
      </div>
    </main>
  );
}
