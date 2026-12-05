import { useEffect, useState } from 'react';
import { departments } from '../data/academics';
import { fetchPublished } from '../services/content';

// Departments from Firestore once any are published; otherwise the built-in list.
export default function useDepartments() {
  const [list, setList] = useState(departments);

  useEffect(() => {
    let active = true;
    fetchPublished('departments', 100)
      .then((published) => { if (active && published.length) setList(published); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return list;
}
