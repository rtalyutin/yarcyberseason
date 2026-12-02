import { GraduationCap } from '@phosphor-icons/react';
import { preparationHref } from '../lib/preparation.js';
import { InternalLink } from './CommunityLinks.jsx';
import './preparation-link.css';

export function PreparationLink({ program, discipline, source, map, children }) {
  const href = preparationHref(program, { discipline, source, map });
  return <InternalLink className="preparation-link" href={href}>
    <GraduationCap size={20} aria-hidden="true" />
    {children}
  </InternalLink>;
}
