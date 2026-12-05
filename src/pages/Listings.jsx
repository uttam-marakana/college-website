import CollectionPage from '../components/content/CollectionPage';
import { departments } from '../data/academics';

export function Departments() {
  return <CollectionPage pageKey="departments" collection="departments" detailBase="/departments" fallback={departments} />;
}
export function Faculty() {
  return <CollectionPage pageKey="faculty" collection="faculty" detailBase="/faculty" />;
}
export function Notices() {
  return <CollectionPage pageKey="notices" collection="notices" detailBase="/notices" />;
}
export function News() {
  return <CollectionPage pageKey="news" collection="news" detailBase="/news" />;
}
export function Events() {
  return <CollectionPage pageKey="events" collection="events" detailBase="/events" />;
}
