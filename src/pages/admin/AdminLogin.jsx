import { useState } from 'react';
import { useSearchParams, Navigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import SEO from '../../components/common/SEO';
import useAuth from '../../hooks/useAuth';
import { signIn, signOutUser } from '../../firebase/auth';
import { firebaseReady } from '../../firebase/config';

const schema = Yup.object({
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  password: Yup.string().required('Password is required'),
});

export default function AdminLogin() {
  const { loading, user, isAdmin } = useAuth();
  const [params] = useSearchParams();
  const timedOut = params.get('reason') === 'timeout';
  const [error, setError] = useState('');

  if (!loading && user && isAdmin) return <Navigate to="/admin" replace />;

  return (
    <main className="admin-login">
      <SEO title="Admin sign in" path="/admin/login" noindex />
      <div className="glass admin-login-card">
        <span className="eyebrow">Sarvodaya College</span>
        <h1>Admin sign in</h1>

        {!firebaseReady ? (
          <p className="form-status err">
            Firebase is not configured. Add the VITE_FIREBASE_* values to .env.local and restart the dev server.
          </p>
        ) : (
          <Formik
            initialValues={{ email: '', password: '', remember: true }}
            validationSchema={schema}
            onSubmit={async (values, { setSubmitting }) => {
              setError('');
              try {
                await signIn(values.email, values.password, { remember: values.remember });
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
                {timedOut && <p className="signin-notice">You were signed out after a period of inactivity. Please sign in again.</p>}
                {error && <p role="alert" className="form-status err">{error}</p>}
                {!loading && user && !isAdmin && (
                  <p role="alert" className="form-status err">
                    This account does not have admin access.{' '}
                    <button type="button" className="link-btn" onClick={signOutUser}>Sign out</button>
                  </p>
                )}
                <label className="keep-signed-in">
                  <Field type="checkbox" name="remember" />
                  Keep me signed in on this device
                </label>
                <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Signing in…' : 'Sign in'}
                </button>
              </Form>
            )}
          </Formik>
        )}
      </div>
    </main>
  );
}
