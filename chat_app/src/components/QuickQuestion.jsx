import React from 'react';

// Assuming you have icons imported (e.g., from lucide-react)
import { BarChart3, TrendingUp, DollarSign, Users } from 'lucide-react';

// Sample quick questions data (you can move this to a separate file or pass as props)
const quickQuestions = [
  { text: 'Which products brought in the most money?', icon: DollarSign },
  { text: 'Show me top 3 products by revenue', icon: BarChart3 },
  { text: 'How does this week compare to last week?', icon: TrendingUp },
  { text: 'How many orders did we get in the last 7 days?', icon: Users },
];

const QuickQuestions = ({ handleQuickQuestion }) => {
  return (
    <div className="quick-questions">
      <p className="quick-questions-title">Quick Questions</p>
      <div className="quick-questions-grid">
        {quickQuestions.map((q, idx) => {
          const Icon = q.icon;
          return (
            <button
              key={idx} // OK to use index here if list is static
              onClick={() => handleQuickQuestion(q.text)}
              className="quick-question-btn"
              aria-label={`Ask: ${q.text}`}
            >
              <Icon className="quick-question-icon" />
              <span className="quick-question-text">{q.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickQuestions;