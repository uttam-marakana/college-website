import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import SEO from '../components/common/SEO';
import { requestPasswordReset } from '../firebase/auth';
import { firebaseReady } from '../firebase/config';

const schema = Yup.object({ email: Yup.string().trim().email('Enter a valid email').required('Email is required') });

// Asks for the account email and sends a reset link. The reply is the same whether or not the account exists.
export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  return (
    <div className="auth-page">
      <SEO title="Reset your password" path="/forgot-password" noindex />
      <div className="glass auth-card">
        <span className="eyebrow">Sarvodaya College</span>
        <h1>Reset your password</h1>
        {sent ? (
          <>
            <p role="status">If an account exists for that email, a reset link has been sent. Check your inbox and spam folder. The link expires after a short time.</p>
            <Link className="card-link" to="/login">← Back to sign in</Link>
          </>
        ) : (
          <>
            <p>Enter the email you used to register. We'll send you a link to choose a new password.</p>
            {!firebaseReady ? (
              <p className="form-status err">Password reset is not available right now.</p>
            ) : (
              <Formik
                initialValues={{ email: '' }}
                validationSchema={schema}
                onSubmit={async (values, { setSubmitting }) => {
                  await requestPasswordReset(values.email);
                  setSent(true);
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
                    <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Sending…' : 'Send reset link'}
                    </button>
                  </Form>
                )}
              </Formik>
            )}
            <Link className="card-link" to="/login">← Back to sign in</Link>
          </>
        )}
      </div>
    </div>
  );
}
