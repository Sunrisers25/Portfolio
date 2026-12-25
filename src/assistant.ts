import { profile, projects, achievements, experience, education } from './data.ts';
import { normalize } from './search.ts';

export type Answer = { text: string; links: [string, string][] };
type Topic = Answer & { id: string; label: string };
export const topics: Topic[] = [
  { id: 'profile', label: 'Professional summary, education, hiring and skills', text: `${profile.shortName} studies ${education[0].title} at ${education[0].institution}. His portfolio covers applied AI, full-stack development, and technical community leadership.`, links: [['Recruiter View', '/recruiter'], ['About Naveen', '/#about'], ['Technical skills', '/#skills']] },
  { id: 'resume', label: 'Download résumé, CV and recruiter view', text: 'Download the résumé or open Recruiter View for a printable summary.', links: [['Download résumé', profile.resume], ['Recruiter View', '/recruiter']] },
  { id: 'contact', label: 'Contact, email, LinkedIn, availability and location', text: `Naveen is based in ${profile.location} and is open to internships and collaborations.`, links: [['Email Naveen', 'mailto:' + profile.email], ['LinkedIn', profile.linkedin], ['Contact form', '/#contact']] },
  { id: 'awards', label: 'Hackathons, awards, results, achievements and certificates', text: achievements.slice(0, 3).map(item => `${item.name}: ${item.result}.`).join(' '), links: [['Hall of Achievements', '/#achievements'], ['Certificates', '/#certificates']] },
  { id: 'leadership', label: 'Leadership, mentorship, professional experience and CodePulse', text: experience.slice(0, 2).map(item => item.role + '. ' + item.detail).join(' '), links: [['Experience & Leadership', '/#experience']] },
  ...projects.map(project => ({
    id: project.id, label: `${project.name}: ${project.domain}. ${project.stack.join(', ')}`,
    text: `${project.description} ${project.limitations}`,
    links: [[project.name + ' case study', '/projects/' + project.id] as [string, string], ...(project.github ? [['GitHub repository', project.github] as [string, string]] : [])]
  }))
];

export function lookupTopic(id: string) { return topics.find(topic => topic.id === id); }

export function localAnswer(question: string): Answer {
  const input = normalize(question);
  if (/\b(resume|cv)\b/.test(input)) return lookupTopic('resume')!;
  if (/\b(contact|email|linkedin|reach)\b/.test(input)) return lookupTopic('contact')!;
  if (/hackathon|award|achiev|winner/.test(input)) return lookupTopic('awards')!;
  if (/leadership|mentor|experience|president/.test(input) && !/ai engineering/.test(input)) return lookupTopic('leadership')!;
  const exact = projects.find(project => input.includes(normalize(project.name)));
  if (exact) return lookupTopic(exact.id)!;
  if (/project|backend|engineer|ai\b/.test(input)) {
    const selection = (/backend|api/.test(input)
      ? projects.filter(project => project.stack.includes('FastAPI'))
      : projects.filter(project => project.featured && project.github)).slice(0, 3);
    return { text: selection.map(item => `${item.name}: ${item.description}`).join(' '), links: selection.map(project => [project.name, '/projects/' + project.id]) };
  }
  if (/hire|about|naveen|education|skill/.test(input)) return lookupTopic('profile')!;
  return { text: 'I couldn’t match that question to the published portfolio. Try a project name, an award, technical skills, or contact information.', links: [['Explore projects', '/projects']] };
}
