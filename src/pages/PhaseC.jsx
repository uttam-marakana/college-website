import CollectionPage from '../components/content/CollectionPage';
import InfoPage from '../components/content/InfoPage';
import { site } from '../config/site';

const info = site.info;

export function Library() {
  return (
    <InfoPage
      eyebrow="Learning resources"
      title="Library"
      intro="Books, journals and digital resources for students and faculty."
      docCategory="library"
      sections={[
        { title: 'Collections', text: info.library.collections },
        { title: 'Reading hours', text: info.library.hours },
        { title: 'Digital access', text: info.library.digital },
      ]}
    />
  );
}

export function Placements() {
  return (
    <InfoPage
      eyebrow="Careers"
      title="Placements"
      intro="Placement records and training support, published once verified."
      docCategory="placement"
      sections={[
        { title: 'Placement record', text: info.placements.record },
        { title: 'Recruiters', text: info.placements.recruiters },
        { title: 'Training support', text: info.placements.training },
      ]}
    />
  );
}

export function IQAC() {
  return (
    <InfoPage
      eyebrow="Institution"
      title="IQAC"
      intro="The Internal Quality Assurance Cell and its reports."
      docCategory="iqac"
      sections={[
        { title: 'Mandate', text: info.iqac.mandate },
        { title: 'Activities', text: info.iqac.activities },
        { title: 'Reports', text: info.iqac.reports },
      ]}
    />
  );
}

export function StudentCorner() {
  return (
    <InfoPage
      eyebrow="Students"
      title="Student Corner"
      intro="Support services, student clubs and how to raise a concern."
      docCategory="student"
      sections={[
        { title: 'Support services', text: info.students.support },
        { title: 'Clubs and societies', text: info.students.clubs },
        { title: 'Grievance redressal', text: info.students.grievance },
      ]}
    />
  );
}

export function Research() {
  return (
    <CollectionPage
      eyebrow="Institution"
      title="Research"
      subtitle="Research projects, publications and academic work."
      collection="research"
      detailBase="/research"
      emptyTitle="Research profiles coming soon"
      emptyText="Research activity is published here once verified."
    />
  );
}

export function Alumni() {
  return (
    <CollectionPage
      eyebrow="Community"
      title="Alumni"
      subtitle="Stories and achievements from our alumni network."
      collection="alumni"
      detailBase="/alumni"
      emptyTitle="Alumni stories coming soon"
      emptyText="Alumni stories will be shared here with the alumni's consent."
    />
  );
}

export function Careers() {
  return (
    <CollectionPage
      eyebrow="Work with us"
      title="Careers"
      subtitle="Current openings at the college."
      collection="careers"
      detailBase="/careers"
      emptyTitle="No open positions right now"
      emptyText="Vacancies are posted here when they are approved."
    />
  );
}

export function Gallery() {
  return (
    <CollectionPage
      eyebrow="Campus life"
      title="Gallery"
      subtitle="Glimpses of life on campus."
      collection="gallery"
      emptyTitle="Gallery is being prepared"
      emptyText="Campus photographs will appear here once they are published."
    />
  );
}
