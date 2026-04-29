import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const Accordion = ({ herbData }) => {
  const [openSection, setOpenSection] = useState('description');

  const sections = [
    { id: 'description', title: 'Detailed Description', content: herbData.description },
    { id: 'howToUse', title: 'How to Use & Dosage', content: herbData.howToUse },
    { id: 'benefits', title: 'Health Benefits', content: herbData.benefits },
    { id: 'precautions', title: 'Safety & Precautions', content: herbData.precautions },
  ];

  return (
    <div className="overflow-hidden rounded-[1.8rem] border border-[var(--line)] bg-white/82 shadow-sm">
      {sections.map((section) => {
        const isOpen = openSection === section.id;

        return (
          <div key={section.id} className="border-b border-[rgba(47,122,69,0.08)] last:border-none">
            <button
              type="button"
              onClick={() => setOpenSection(isOpen ? null : section.id)}
              className="flex w-full items-center justify-between bg-[rgba(231,241,217,0.42)] px-5 py-5 text-left transition hover:bg-[rgba(231,241,217,0.68)]"
            >
              <span className="text-sm font-black uppercase tracking-[0.18em] text-[var(--leaf-deep)]">{section.title}</span>
              <ChevronDown size={18} className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen ? (
              <div className="bg-white px-6 py-6">
                <div className="whitespace-pre-line text-base leading-7 text-[var(--muted)]">
                  {section.content || 'This section is being cultivated and will be updated soon.'}
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export default Accordion;
