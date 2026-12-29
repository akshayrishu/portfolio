import React from 'react';
import {
  PinnedNoteTimeline,
  type TimelineStep,
} from '../components/PinnedNoteTimeline';

const SOFT_SKILL_STEPS: TimelineStep[] = [
  {
    title: 'Strategic Thinking',
    description:
      'I approach challenges with a clear mindset, analyze possibilities, and turn complex problems into practical solutions through thoughtful decision-making.',
    theme: 'coral',
  },
  {
    title: 'Team Collaboration',
    description:
      'I value different perspectives, communicate ideas effectively, and enjoy working together to achieve shared goals and better outcomes.',
    theme: 'sky',
  },
  {
    title: 'Time Management',
    description:
      'I prioritize tasks, manage deadlines efficiently, and maintain a balance between productivity, learning, and delivering quality work.',
    theme: 'mint',
  },
  {
    title: 'Adaptability',
    description:
      'I embrace change, explore new technologies, and continuously adapt my approach to overcome challenges and grow as an engineer.',
    theme: 'coral',
  },
];

export const SoftSkillsSection: React.FC = () => {
  return (
    <section
      id="soft-skills"
      aria-label="Soft Skills"
      className="relative w-full bg-[#000000] text-[#FFFFFF] py-14 sm:py-16 md:py-20"
      style={{ overflowX: 'clip' }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center mb-10 sm:mb-12 md:mb-14">
        <h2 className="section-title font-kanit uppercase text-white mb-4">
          SOFT SKILLS
        </h2>
        
      </div>

      <PinnedNoteTimeline steps={SOFT_SKILL_STEPS} />
    </section>
  );
};

export default SoftSkillsSection;
