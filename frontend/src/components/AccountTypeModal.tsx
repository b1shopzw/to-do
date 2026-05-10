import React from 'react';

interface AccountTypeModalProps {
  onSelect: (type: string) => void;
}

const AccountTypeModal: React.FC<AccountTypeModalProps> = ({ onSelect }) => {
  const options = [
    { 
      id: 'personal', 
      title: 'Personal', 
      desc: 'For your private tasks and goals', 
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      )
    },
    { 
      id: 'work', 
      title: 'Work', 
      desc: 'Manage your professional projects', 
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
        </svg>
      )
    },
    { 
      id: 'school', 
      title: 'School', 
      desc: 'Keep track of your studies and exams', 
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 10L12 5 2 10l10 5 10-5z"></path>
          <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
        </svg>
      )
    },
  ];

  return (
    <div className="modal-overlay">
      <div className="account-type-card">
        <h1>Welcome!</h1>
        <p style={{ color: 'var(--text-muted)' }}>How would you like to use your account today?</p>
        
        <div className="type-options">
          {options.map((opt) => (
            <button key={opt.id} className="type-btn" onClick={() => onSelect(opt.id)}>
              <span className="icon">{opt.icon}</span>
              <span className="label">
                <span className="title">{opt.title}</span>
                <span className="desc">{opt.desc}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AccountTypeModal;
