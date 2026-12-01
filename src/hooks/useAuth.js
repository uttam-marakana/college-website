import { useEffect, useState } from 'react';
import { subscribeAuth } from '../firebase/auth';

export default function useAuth() {
  const [state, setState] = useState({ loading: true, user: null, isAdmin: false, isStudent: false });
  useEffect(
    () => subscribeAuth((user, isAdmin, isStudent) => setState({ loading: false, user, isAdmin, isStudent })),
    [],
  );
  return state;
}
