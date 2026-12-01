import InfoPage from '../components/content/InfoPage';

// Mandatory disclosure, accreditation and policy pages. Text stays "To be verified" until the college confirms it.
// Documents are uploaded in the admin CMS under the matching category.

export function Disclosure() {
  return (
    <InfoPage
      eyebrow="Compliance"
      title="Mandatory disclosure"
      intro="Institutional information required for public disclosure."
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
      eyebrow="Compliance"
      title="Accreditation"
      intro="Affiliation and accreditation status of the college."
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
      eyebrow="Compliance"
      title="Policies"
      intro="Academic, student and institutional policies."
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
      eyebrow="Compliance"
      title="Right to Information"
      intro="Information about making a request under the Right to Information Act."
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
      eyebrow="Compliance"
      title="Anti-ragging"
      intro="The college's anti-ragging policy and how to report a concern."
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
      eyebrow="Compliance"
      title="Grievance redressal"
      intro="How students and staff can raise a grievance and what happens next."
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
      eyebrow="Compliance"
      title="Internal Complaints Committee"
      intro="Information about the Internal Complaints Committee and how to file a complaint."
      docCategory="icc"
      sections={[
        { title: 'Committee members' },
        { title: 'How to file a complaint' },
      ]}
    />
  );
}
