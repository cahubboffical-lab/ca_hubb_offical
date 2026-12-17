"use client";
import { store } from "@/redux/store";
import { userSignUpData, getIsLoggedIn } from "@/redux/reducer/authSlice";
function current() { const state = store.getState(); const data = userSignUpData(state); return getIsLoggedIn(state) && data?.id != null ? { uid: String(data.id), displayName: data.name || "", email: data.email || null } : null; }
export const firebaseAuth = { get currentUser() { return current(); } };
export const firebaseDb = null;
export default Object.freeze({ offline: true });
export function onAuthStateChanged(_auth, callback) { let last; let active = true; const notify = () => { if (!active)
    return; const user = current(), key = user?.uid || ""; if (key === last)
    return; last = key; callback(user); }; const unsubscribe = store.subscribe(notify); queueMicrotask(notify); return () => { active = false; unsubscribe(); }; }
