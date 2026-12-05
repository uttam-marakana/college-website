import CollectionPage from '../components/content/CollectionPage';
import InfoPage from '../components/content/InfoPage';

export function Library() {
  return <InfoPage pageKey="library" docCategory="library" />;
}
export function Placements() {
  return <InfoPage pageKey="placements" docCategory="placement" />;
}
export function IQAC() {
  return <InfoPage pageKey="iqac" docCategory="iqac" />;
}
export function StudentCorner() {
  return <InfoPage pageKey="students" docCategory="student" />;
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
