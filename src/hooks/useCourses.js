import { useEffect, useState } from 'react';
import { programs } from '../data/academics';
import { fetchPublished } from '../services/content';
import { mergeById } from '../utils/merge';

// All courses: the built-in verified list, merged with courses published in the admin.
// Starts with the built-in list so pages render immediately and without Firebase.
export default function useCourses() {
  const [courses, setCourses] = useState(programs);

  useEffect(() => {
    let active = true;
    fetchPublished('programs', 200)
      .then((published) => active && setCourses(mergeById(programs, published)))
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return courses;
}
