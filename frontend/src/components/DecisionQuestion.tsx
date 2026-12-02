import React from 'react';

interface Option {
    label: string;
    value: string;
}

interface Question {
    id: string;
    text: string;
    options: Option[];
}

interface DecisionQuestionProps {
    question: Question;
    progress: number; // % of questions answered so far
    disabled?: boolean; // older questions in the chat history are no longer answerable
    onOptionSelected: (label: string) => void;
}

export const DecisionQuestion: React.FC<DecisionQuestionProps> = ({ question, progress, disabled = false, onOptionSelected }) => {
    return (
        <div className="bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800/50 rounded-2xl p-6 shadow-sm mb-4 mt-2 max-w-lg">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">{question.text}</h3>
                <div className="flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full font-medium">
                    <span>{progress}% complete</span>
                </div>
            </div>
            
            <div className="grid grid-cols-1 gap-3 mt-4">
                {question.options.map((option) => (
                    <button
                        key={option.label}
                        disabled={disabled}
                        onClick={() => onOptionSelected(option.label)}
                        className="disabled:opacity-50 disabled:pointer-events-none text-left px-5 py-4 border border-gray-200 dark:border-slate-700 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all font-medium text-gray-700 dark:text-gray-300 shadow-sm"
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
};
