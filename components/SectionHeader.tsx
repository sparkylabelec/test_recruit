
import React from 'react';

interface SectionHeaderProps {
  title: string;
  icon?: React.ReactNode;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title, icon }) => (
  <div className="flex items-center gap-2 border-b-2 border-emerald-700 pb-2 mb-4 mt-8">
    {icon && <span className="text-emerald-700">{icon}</span>}
    <h2 className="text-lg font-bold text-gray-800">{title}</h2>
  </div>
);

export default SectionHeader;
