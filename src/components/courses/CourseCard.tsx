import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { domainById, type Course } from '@/lib/courses';
import { CourseArt } from './CourseArt';
export function CourseCard({course,step}:{course:Course;step?:number}) {
 const href=`/courses/${encodeURIComponent(course.slug)}`;
 return <article data-course-card={course.slug} className="tia-course-card group flex h-full min-w-0 flex-col overflow-hidden rounded-[16px] border border-neutral-200 bg-surface hover:border-accent/40">
 <div className="relative"><CourseArt course={course}/>{step!==undefined&&<span className="absolute right-2 top-2 rounded-full bg-white px-2 py-1 text-xs font-semibold text-[#111e35]">Step {step}</span>}</div>
 <div className="tia-course-body flex flex-1 flex-col p-3"><p className="tia-course-domain text-[10px] font-bold uppercase tracking-widest text-accent">{domainById(course.domain)?.label}</p><h3 className="mt-1 text-lg font-semibold leading-tight tracking-[-0.025em] text-ink">{course.title}</h3><p className="tia-course-description mt-1.5 flex-1 text-sm leading-5 text-neutral-600">{course.shortDescription}</p><ul className="tia-course-focus mt-2 flex flex-wrap gap-1" aria-label="Learning focus">{course.focus.slice(0,2).map(t=><li key={t} className="rounded-full border border-neutral-200 bg-subtle px-2 py-0.5 text-[11px] font-medium text-neutral-700">{t}</li>)}</ul><div className="tia-course-action mt-2 border-t border-neutral-200 pt-2"><Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-accent">Explore course <ArrowRight aria-hidden="true" className="size-4"/></Link></div></div></article>;
}
