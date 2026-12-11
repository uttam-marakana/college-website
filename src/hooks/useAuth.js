import { useEffect, useState } from 'react';
import { subscribeAuth } from '../firebase/auth';

const START = {
  loading: true, user: null, isAdmin: false, isEditor: false, canEdit: false,
  isStudent: false, isPending: false, isUnverified: false,
};

export default function useAuth() {
  const [state, setState] = useState(START);
  useEffect(() => subscribeAuth((user, access) => setState({ ...access, loading: false, user })), []);
  return state;
}
