"use client";
import {usePathname,useSearchParams} from 'next/navigation';
import {useMemo} from 'react';
import {categoryParams} from './seo-clean-category';
export function useCategorySearchParams(){const p=usePathname();const q=useSearchParams();return useMemo(()=>categoryParams(p,q?.toString()||''),[p,q]);}
