'use client';
import styles from './NewsPagination.module.css';
export default function NewsPagination({page,lastPage,onChange,loading,label="News pagination",showSinglePage=false}){
 if(lastPage<=1&&!showSinglePage)return null;
 const pages=[...new Set([1,page-1,page,page+1,lastPage].filter(n=>n>=1&&n<=lastPage))].sort((a,b)=>a-b);
 return <nav aria-label={label} className={styles.pagination}><button disabled={loading||page===1} onClick={()=>onChange(page-1)} aria-label="Previous page">‹</button>{pages.map((n,i)=><span key={n}>{i>0&&n-pages[i-1]>1&&<span className={styles.ellipsis}>…</span>}<button disabled={loading} aria-current={page===n?'page':undefined} onClick={()=>onChange(n)}>{n}</button></span>)}<button disabled={loading||page===lastPage} onClick={()=>onChange(page+1)} aria-label="Next page">›</button></nav>;
}
