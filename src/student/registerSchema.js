import * as Yup from 'yup';

// Student sign-up form. Field names match the form; the service maps them to the stored profile.
export const registerSchema = Yup.object({
  fullName: Yup.string().trim().min(2, 'Enter your full name').required('Full name is required'),
  email: Yup.string().trim().email('Enter a valid email').required('Email is required'),
  phone: Yup.string().trim().matches(/^[0-9+\-\s]{7,15}$/, 'Enter a valid phone number').required('Phone is required'),
  enrolmentNumber: Yup.string().trim().min(3, 'Enter your enrolment number').required('Enrolment number is required'),
  courseId: Yup.string().required('Choose your course'),
  year: Yup.string().trim().matches(/^\d{4}$/, 'Enter the four-digit year you joined').required('Year is required'),
  password: Yup.string().min(8, 'Use at least 8 characters').required('Password is required'),
  confirmPassword: Yup.string().oneOf([Yup.ref('password')], 'Passwords do not match').required('Confirm your password'),
});
