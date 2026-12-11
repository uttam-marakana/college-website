import * as Yup from 'yup';

// What a student may edit on their own profile. Email and access are not editable.
export const profileSchema = Yup.object({
  title: Yup.string().trim().min(2, 'Enter your full name').required('Full name is required'),
  phone: Yup.string().trim().matches(/^[0-9+\-\s]{7,15}$/, 'Enter a valid phone number').required('Phone is required'),
  enrolmentNumber: Yup.string().trim().min(3, 'Enter your enrolment number').required('Enrolment number is required'),
  courseId: Yup.string().required('Choose your course'),
  year: Yup.string().trim().matches(/^\d{4}$/, 'Enter the four-digit year you joined').required('Year is required'),
});
