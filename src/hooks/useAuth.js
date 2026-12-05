import { useEffect, useState } from 'react';
import { subscribeAuth } from '../firebase/auth';

export default function useAuth() {
  const [state, setState] = useState({ loading: true, user: null, isAdmin: false, isStudent: false, isPending: false });
  useEffect(
    () => subscribeAuth((user, isAdmin, isStudent, isPending) => setState({ loading: false, user, isAdmin, isStudent, isPending })),
    [],
  );
  return state;
}
