import { useEffect, useState } from 'react';
import { programs } from '../data/academics';
import { fetchPublished } from '../services/content';

// Courses come from Firestore once any are published. Until then (or without Firebase),
// the built-in list in src/data/academics.js is used. Run scripts/seed-courses.mjs once to copy it into Firestore.
export default function useCourses() {
  const [courses, setCourses] = useState(programs);

  useEffect(() => {
    let active = true;
    fetchPublished('programs', 200)
      .then((published) => { if (active && published.length) setCourses(published); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return courses;
}
