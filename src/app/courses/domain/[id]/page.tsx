import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { courses, domains, domainById } from '@/lib/courses';
import { CourseSearch } from '@/components/CourseSearch';
export function generateStaticParams(){return domains.map(d=>({id:d.id}));}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{const d=domainById((await params).id);return d?{title:`${d.label} | Live Courses`,description:d.description}:{title:'Live Courses'};}
export default async function DomainPage({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{q?:string|string[]}>}){
 const d=domainById((await params).id);if(!d)notFound();const {q}=await searchParams;const query=typeof q==='string'?q.slice(0,100):'';const tracks=courses.filter(c=>c.domain===d.id&&c.slug!=='foundational-masterclass');const soon=d.id==='vibe-coding';const name=d.id==='ai'?'Artificial Intelligence':d.label;
 return <div className="bg-subtle"><section className="tia-course-catalogue mx-auto max-w-7xl px-4 sm:px-6"><div className="tia-catalogue-heading"><div><Link href="/courses" className="inline-flex items-center gap-1 text-xs font-semibold text-accent"><ArrowLeft className="size-3"/> All domains</Link><h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Explore {name} courses</h1><p className="mt-1 text-sm text-neutral-600">{d.description}</p></div><Link href={`/request-callback?course=${encodeURIComponent(d.label)}`} className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neutral-300 bg-surface px-3 py-2 text-xs font-semibold text-accent">{soon?'Register interest':'Get course guidance'}<ArrowRight className="size-3"/></Link></div>
 {soon?<div className="rounded-2xl border border-neutral-200 bg-surface p-6 text-center"><Sparkles className="mx-auto size-8 text-accent"/><h2 className="mt-3 text-xl font-semibold text-ink">Vibe Coding tracks are coming soon.</h2><p className="mt-2 text-neutral-600">Register your interest in future live training.</p></div>:<CourseSearch courses={tracks} initialQuery={query}/>}</section>
 <section className="border-t border-neutral-200 bg-surface py-5"><div className="mx-auto max-w-7xl px-4 sm:px-6"><h2 className="text-lg font-semibold text-ink">Explore another domain</h2><div className="mt-2 flex flex-wrap gap-2">{domains.filter(x=>x.id!==d.id).map(x=><Link key={x.id} href={`/courses/domain/${x.id}`} className="rounded-full border border-neutral-200 bg-subtle px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent">{x.label} →</Link>)}</div></div></section></div>;
}
