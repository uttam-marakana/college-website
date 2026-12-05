import InfoPage from '../components/content/InfoPage';

// Mandatory disclosure, accreditation, policy and committee pages. Text, headings and contacts are
// editable in the admin; documents are uploaded under the matching category.

export function Disclosure() {
  return <InfoPage pageKey="disclosure" docCategory="disclosure" />;
}
export function Accreditation() {
  return <InfoPage pageKey="accreditation" docCategory="accreditation" />;
}
export function Policies() {
  return <InfoPage pageKey="policies" docCategory="policies" />;
}
export function RTI() {
  return <InfoPage pageKey="rti" docCategory="rti" />;
}
export function AntiRagging() {
  return <InfoPage pageKey="anti-ragging" docCategory="anti-ragging" />;
}
export function Grievance() {
  return <InfoPage pageKey="grievance" docCategory="grievance" />;
}
export function ICC() {
  return <InfoPage pageKey="icc" docCategory="icc" />;
}
