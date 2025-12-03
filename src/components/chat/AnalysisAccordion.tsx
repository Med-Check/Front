import { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

interface AnalysisStep {
  step: number;
  message: string;
  status: 'in_progress' | 'completed';
  details?: any;
}

interface AnalysisAccordionProps {
  steps: AnalysisStep[];
  isAnalyzing?: boolean;
}

const AnalysisAccordion = ({ steps, isAnalyzing }: AnalysisAccordionProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (steps.length === 0) return null;

  const currentStep = steps[steps.length - 1];

  return (
    <div className="mb-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800"
      >
        {isAnalyzing && <Loader2 size={14} className="animate-spin" />}
        <span>{currentStep.message}</span>
        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {isExpanded && (
        <div className="mt-2 pl-4 border-l-2 border-gray-200">
          {steps.map((step, index) => (
            <div key={index} className="py-1 text-sm text-gray-500">
              <span className={step.status === 'completed' ? 'text-green-600' : ''}>
                {step.status === 'completed' ? '✓' : '○'} {step.message}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AnalysisAccordion;
