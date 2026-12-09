import type { Course } from '@/lib/courses';
const python=[
 ['Print','Display messages and format simple output.'],['Datatypes','Understand numbers, strings and other values.'],['Variables','Name, assign and update values.'],['Operators','Use arithmetic, comparison and logical operators.'],['Strings','Read, slice and manipulate text.'],['Lists','Create and modify ordered collections.'],['Sets','Work with unique items and set operations.'],['Tuples','Use ordered, immutable collections.'],['Dictionaries','Store and retrieve key-value pairs.'],['Conversions','Convert lists, tuples and dictionaries.'],['Conditional decision making','Choose actions with if, elif and else.'],['Iterative loops','Repeat actions using loops.'],['Functions','Organize reusable pieces of code.'],['Exceptions','Handle errors using exception handling.']
];
const sql=[
 ['Introduction to SQL & databases','Understand tables and relational databases.'],['Database, schema & user','Understand organization and database users.'],['SQL data types','Choose types for stored values.'],['DDL — structure','Create and change database objects.'],['DDL — constraints','Maintain data integrity with constraints.'],['DML — data','Insert, update and delete rows.'],['DQL — SELECT','Retrieve data using SELECT queries.'],['Practice data setup','Prepare example tables and records.'],['Basic operators','Filter and compare query results.'],['String functions','Manipulate text values.'],['Date & time functions','Work with dates and timestamps.'],['Aggregate functions','Summarize rows and groups.'],['Joins','Combine related data from tables.'],['Set operations','Combine and compare result sets.'],['Common table expressions','Organize multi-step queries.'],['Analytical functions','Analyze rows using window functions.']
];
export function moduleOverview(course:Course):{title:string;summary:string}[]{
 const mapped=course.slug.toLowerCase()==='python'?python:course.slug==='sql-language-course'?sql:undefined;
 if(mapped&&mapped.length===course.lessons.length)return mapped.map(([title,summary])=>({title,summary}));
 if(course.lessons.length){const ordered=[...course.lessons];if(ordered.every(l=>/^\d+\./.test(l.title)))ordered.sort((a,b)=>parseInt(a.title)-parseInt(b.title));return ordered.map(l=>({title:l.title.replace(/^\d+\.\s*/,'').replace(/\s+— (?:PySpark )?(?:Explainer|Legendary Explainer)$/i,''),summary:'Included in the course syllabus.'}));}
 return course.focus.map(title=>({title,summary:'Core learning topic.'}));
}
