import { store } from "@/redux/store";
import { userSignUpData, getIsLoggedIn } from "@/redux/reducer/authSlice";
export function draftKey(key) { const state = store.getState(); const id = userSignUpData(state)?.id; if (!getIsLoggedIn(state) || id == null)
    throw new Error("Sign in to access Short Stay drafts."); return `${key}:${encodeURIComponent(String(id))}`; }
