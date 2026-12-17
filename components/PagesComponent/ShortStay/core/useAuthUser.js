"use client";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { userSignUpData, getIsLoggedIn } from "@/redux/reducer/authSlice";
export function useAuthUser() { const data = useSelector(userSignUpData), loggedIn = useSelector(getIsLoggedIn); const user = useMemo(() => loggedIn && data?.id != null ? { uid: String(data.id), displayName: data.name || "", email: data.email || null } : null, [loggedIn, data]); return { user, loading: false }; }
