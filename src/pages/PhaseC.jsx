import CollectionPage from '../components/content/CollectionPage';
import InfoPage from '../components/content/InfoPage';
import { site } from '../config/site';

const info = site.info;

export function Library() {
  return (
    <InfoPage
      pageKey="library"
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
      pageKey="placements"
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
      pageKey="iqac"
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
      pageKey="students"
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
  return <CollectionPage pageKey="research" collection="research" detailBase="/research" />;
}

export function Alumni() {
  return <CollectionPage pageKey="alumni" collection="alumni" detailBase="/alumni" />;
}

export function Careers() {
  return <CollectionPage pageKey="careers" collection="careers" detailBase="/careers" />;
}

export function Gallery() {
  return <CollectionPage pageKey="gallery" collection="gallery" />;
}
