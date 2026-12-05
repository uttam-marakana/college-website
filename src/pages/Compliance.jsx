import InfoPage from '../components/content/InfoPage';

// Mandatory disclosure, accreditation and policy pages. Page text comes from Page text; section text stays
// "To be verified" until the college confirms it. Documents are uploaded in the admin under the matching category.

export function Disclosure() {
  return (
    <InfoPage
      pageKey="disclosure"
      docCategory="disclosure"
      sections={[
        { title: 'Institutional information' },
        { title: 'Faculty and infrastructure' },
        { title: 'Results and student data' },
      ]}
    />
  );
}

export function Accreditation() {
  return (
    <InfoPage
      pageKey="accreditation"
      docCategory="accreditation"
      sections={[
        { title: 'Affiliation', text: 'Affiliated to Saurashtra University.' },
        { title: 'Accreditation status' },
      ]}
    />
  );
}

export function Policies() {
  return (
    <InfoPage
      pageKey="policies"
      docCategory="policies"
      sections={[
        { title: 'Academic policies' },
        { title: 'Student policies' },
        { title: 'Institutional policies' },
      ]}
    />
  );
}

export function RTI() {
  return (
    <InfoPage
      pageKey="rti"
      docCategory="rti"
      sections={[
        { title: 'Public Information Officer' },
        { title: 'How to make a request' },
      ]}
    />
  );
}

export function AntiRagging() {
  return (
    <InfoPage
      pageKey="anti-ragging"
      docCategory="anti-ragging"
      sections={[
        { title: 'Anti-ragging policy' },
        { title: 'Reporting and helpline' },
      ]}
    />
  );
}

export function Grievance() {
  return (
    <InfoPage
      pageKey="grievance"
      docCategory="grievance"
      sections={[
        { title: 'How to raise a grievance' },
        { title: 'Grievance committee' },
      ]}
    />
  );
}

export function ICC() {
  return (
    <InfoPage
      pageKey="icc"
      docCategory="icc"
      sections={[
        { title: 'Committee members' },
        { title: 'How to file a complaint' },
      ]}
    />
  );
}
