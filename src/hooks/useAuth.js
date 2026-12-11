import { useEffect, useState } from 'react';
import { subscribeAuth } from '../firebase/auth';

export default function useAuth() {
  const [state, setState] = useState({ loading: true, user: null, isAdmin: false, isStudent: false, isPending: false, isUnverified: false });
  useEffect(
    () => subscribeAuth((user, isAdmin, isStudent, isPending, isUnverified) => setState({ loading: false, user, isAdmin, isStudent, isPending, isUnverified })),
    [],
  );
  return state;
}
