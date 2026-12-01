import CollectionPage from '../components/content/CollectionPage';
import { departments } from '../data/academics';

export function Departments() {
  return (
    <CollectionPage
      eyebrow="Academics"
      title="Departments"
      subtitle="The academic departments that deliver our courses."
      collection="departments"
      detailBase="/departments"
      fallback={departments}
      mergeFallback
      emptyTitle="Departments will be listed soon"
      emptyText="Department information is published here once verified."
    />
  );
}

export function Faculty() {
  return (
    <CollectionPage
      eyebrow="People"
      title="Faculty"
      subtitle="Our teaching and research faculty."
      collection="faculty"
      detailBase="/faculty"
      emptyTitle="Faculty profiles coming soon"
      emptyText="Profiles are added from approved faculty records."
    />
  );
}

export function Notices() {
  return (
    <CollectionPage
      eyebrow="Updates"
      title="Notices"
      subtitle="Official announcements from the college."
      collection="notices"
      detailBase="/notices"
      emptyTitle="No notices yet"
      emptyText="Official notices will appear here as soon as they are published."
    />
  );
}

export function News() {
  return (
    <CollectionPage
      eyebrow="Updates"
      title="News"
      subtitle="Stories and achievements from across the campus."
      collection="news"
      detailBase="/news"
      emptyTitle="No news yet"
      emptyText="College news will appear here once published."
    />
  );
}

export function Events() {
  return (
    <CollectionPage
      eyebrow="Campus life"
      title="Events"
      subtitle="Upcoming and past events on campus."
      collection="events"
      detailBase="/events"
      emptyTitle="No events yet"
      emptyText="Check back soon for campus events and activities."
    />
  );
}
