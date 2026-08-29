import { Question, Difficulty } from '@/types';

// Comprehensive question bank organized by type and job relevance
export const QUESTIONS: Question[] = [
  // === INTRODUCTION QUESTIONS ===
  {
    id: 'intro-1',
    type: 'introduction',
    question: 'Tell me about yourself.',
    followUps: [
      'What aspects of your background are most relevant to this role?',
      'What motivated you to pursue this career path?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
  },
  {
    id: 'intro-2',
    type: 'introduction',
    question: 'Why are you interested in this position?',
    followUps: [
      'What specific aspects of this role appeal to you most?',
      'How does this position align with your career goals?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
  },
  {
    id: 'intro-3',
    type: 'introduction',
    question: 'Where do you see yourself in five years?',
    followUps: [
      'What steps are you taking to achieve those goals?',
      'How does this position fit into your long-term plans?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
  },
  {
    id: 'intro-4',
    type: 'introduction',
    question: 'What interests you most about our company?',
    followUps: [
      'What specific projects or initiatives have caught your attention?',
      'How do you see yourself contributing to our mission?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
  },
  {
    id: 'intro-5',
    type: 'introduction',
    question: 'What makes you a good fit for this role?',
    followUps: [
      'Can you give me a specific example that demonstrates this?',
      'What unique perspective would you bring to our team?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
  },

  // === BEHAVIORAL QUESTIONS (STAR Framework) ===
  {
    id: 'beh-1',
    type: 'behavioral',
    question: 'Tell me about a time you faced a difficult problem at work.',
    followUps: [
      'What was the situation and what made it difficult?',
      'What was the outcome of your approach?',
      'What would you do differently if faced with a similar situation?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
    starFramework: true,
  },
  {
    id: 'beh-2',
    type: 'behavioral',
    question: 'Describe a time when you had to work with a difficult team member.',
    followUps: [
      'How did you handle the interpersonal challenges?',
      'What was the result of the collaboration?',
      'What did you learn from this experience?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
    starFramework: true,
  },
  {
    id: 'beh-3',
    type: 'behavioral',
    question: 'Tell me about a time you made a mistake. How did you handle it?',
    followUps: [
      'What would you do differently?',
      'What steps did you take to prevent it from happening again?',
      'How did you communicate the mistake to others?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
    starFramework: true,
  },
  {
    id: 'beh-4',
    type: 'behavioral',
    question: 'Give me an example of when you had to meet a tight deadline.',
    followUps: [
      'How did you prioritize your tasks?',
      'What trade-offs did you have to make?',
      'Were you able to deliver everything on time?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
    starFramework: true,
  },
  {
    id: 'beh-5',
    type: 'behavioral',
    question: 'Describe a situation where you had to adapt to a major change.',
    followUps: [
      'What was the change and how did it affect your work?',
      'How did you manage the transition?',
      'What helped you succeed in the new situation?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
    starFramework: true,
  },
  {
    id: 'beh-6',
    type: 'behavioral',
    question: 'Tell me about a time you went above and beyond for a customer or colleague.',
    followUps: [
      'What motivated you to exceed expectations?',
      'What was the impact of your extra effort?',
      'How did this experience shape your approach to work?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
    starFramework: true,
  },
  {
    id: 'beh-7',
    type: 'behavioral',
    question: 'Describe a time when you had to persuade others to accept your idea.',
    followUps: [
      'What was your approach to persuasion?',
      'What challenges did you face?',
      'What was the outcome?',
    ],
    difficulty: ['advanced', 'expert'],
    forJobs: ['*'],
    starFramework: true,
  },
  {
    id: 'beh-8',
    type: 'behavioral',
    question: 'Tell me about a time you received critical feedback. How did you respond?',
    followUps: [
      'How did you implement the feedback?',
      'What was the result of making those changes?',
      'How has this affected how you receive feedback now?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
    starFramework: true,
  },
  {
    id: 'beh-9',
    type: 'behavioral',
    question: 'Describe a situation where you had to make a decision with limited information.',
    followUps: [
      'What information did you have and what was missing?',
      'How did you approach the decision-making process?',
      'What was the outcome?',
    ],
    difficulty: ['advanced', 'expert'],
    forJobs: ['*'],
    starFramework: true,
  },
  {
    id: 'beh-10',
    type: 'behavioral',
    question: 'Tell me about a time you led a team through a challenging project.',
    followUps: [
      'What were the biggest challenges?',
      'How did you keep the team motivated?',
      'What would you do differently next time?',
    ],
    difficulty: ['advanced', 'expert'],
    forJobs: ['*'],
    starFramework: true,
  },

  // === TECHNICAL QUESTIONS - Software/Technology ===
  {
    id: 'tech-se-1',
    type: 'technical',
    question: 'Explain the difference between a stack and a queue.',
    followUps: [
      'What are the primary operations for each?',
      'Can you give me an example of when you would use each?',
      'How would you implement a stack using two queues?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['software-engineer', 'frontend-developer', 'backend-developer', 'fullstack-developer'],
  },
  {
    id: 'tech-se-2',
    type: 'technical',
    question: 'What is the difference between SQL and NoSQL databases?',
    followUps: [
      'When would you choose one over the other?',
      'Can you give examples of popular databases in each category?',
      'What are the trade-offs involved?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['software-engineer', 'backend-developer', 'fullstack-developer', 'data-analyst'],
  },
  {
    id: 'tech-se-3',
    type: 'technical',
    question: 'Explain the concept of RESTful API design.',
    followUps: [
      'What are the main HTTP methods used in REST?',
      'What makes an API truly RESTful?',
      'What are some common mistakes in API design?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['software-engineer', 'backend-developer', 'fullstack-developer'],
  },
  {
    id: 'tech-se-4',
    type: 'technical',
    question: 'What is the difference between == and === in JavaScript?',
    followUps: [
      'Why is this distinction important?',
      'Can you give an example where this matters?',
      'How does this compare to other programming languages?',
    ],
    difficulty: ['beginner', 'intermediate'],
    forJobs: ['software-engineer', 'frontend-developer', 'fullstack-developer'],
  },
  {
    id: 'tech-se-5',
    type: 'technical',
    question: 'Explain object-oriented programming principles.',
    followUps: [
      'Can you give examples of each principle?',
      'How do these principles help in software design?',
      'What are the alternatives to OOP?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['software-engineer', 'backend-developer', 'fullstack-developer'],
  },
  {
    id: 'tech-se-6',
    type: 'technical',
    question: 'What is your approach to debugging a complex issue?',
    followUps: [
      'Can you walk me through your debugging process?',
      'What tools do you typically use?',
      'How do you handle bugs that are difficult to reproduce?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['software-engineer', 'frontend-developer', 'backend-developer', 'fullstack-developer'],
  },
  {
    id: 'tech-se-7',
    type: 'technical',
    question: 'Explain the concept of version control and why it\'s important.',
    followUps: [
      'What branching strategies have you used?',
      'How do you handle merge conflicts?',
      'What\'s the difference between Git and GitHub?',
    ],
    difficulty: ['beginner', 'intermediate'],
    forJobs: ['software-engineer', 'frontend-developer', 'backend-developer', 'fullstack-developer'],
  },
  {
    id: 'tech-se-8',
    type: 'technical',
    question: 'Describe your experience with agile development methodologies.',
    followUps: [
      'What ceremonies have you participated in?',
      'How do you handle changing requirements?',
      'What\'s your approach to sprint planning?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['software-engineer', 'frontend-developer', 'backend-developer', 'fullstack-developer', 'product-manager'],
  },
  {
    id: 'tech-se-9',
    type: 'technical',
    question: 'What is the time complexity of a binary search?',
    followUps: [
      'Can you explain why it\'s O(log n)?',
      'What are the prerequisites for binary search?',
      'How does this compare to linear search?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['software-engineer', 'backend-developer', 'fullstack-developer', 'ai-ml-engineer'],
  },
  {
    id: 'tech-se-10',
    type: 'technical',
    question: 'Explain the concept of containerization and Docker.',
    followUps: [
      'What are the advantages of using containers?',
      'How does Docker compare to virtual machines?',
      'What is Kubernetes and why is it used?',
    ],
    difficulty: ['advanced', 'expert'],
    forJobs: ['software-engineer', 'backend-developer', 'fullstack-developer', 'cybersecurity-analyst'],
  },

  // === TECHNICAL QUESTIONS - Data Science/AI ===
  {
    id: 'tech-ds-1',
    type: 'technical',
    question: 'What is the difference between supervised and unsupervised learning?',
    followUps: [
      'Can you give examples of algorithms for each?',
      'When would you choose one over the other?',
      'What are semi-supervised approaches?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['data-scientist', 'ai-ml-engineer', 'data-analyst'],
  },
  {
    id: 'tech-ds-2',
    type: 'technical',
    question: 'Explain overfitting and how to prevent it.',
    followUps: [
      'What techniques do you use to avoid overfitting?',
      'How do you validate that your model isn\'t overfitting?',
      'What is the bias-variance tradeoff?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['data-scientist', 'ai-ml-engineer', 'data-analyst'],
  },
  {
    id: 'tech-ds-3',
    type: 'technical',
    question: 'What metrics would you use to evaluate a classification model?',
    followUps: [
      'When would you prefer one metric over another?',
      'What is the relationship between precision and recall?',
      'How would you handle imbalanced datasets?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['data-scientist', 'ai-ml-engineer', 'data-analyst'],
  },
  {
    id: 'tech-ds-4',
    type: 'technical',
    question: 'Describe a machine learning project you\'ve worked on.',
    followUps: [
      'What was the business problem you were solving?',
      'What data did you use and how did you preprocess it?',
      'What were the results and how did you measure success?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['data-scientist', 'ai-ml-engineer', 'data-analyst'],
  },
  {
    id: 'tech-ds-5',
    type: 'technical',
    question: 'What is the purpose of feature engineering?',
    followUps: [
      'Can you give examples of common feature transformations?',
      'How do you determine which features to create?',
      'What are some challenges in feature engineering?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['data-scientist', 'ai-ml-engineer', 'data-analyst'],
  },

  // === TECHNICAL QUESTIONS - Design ===
  {
    id: 'tech-ux-1',
    type: 'technical',
    question: 'Walk me through your design process for a new feature.',
    followUps: [
      'How do you gather user requirements?',
      'What research methods do you use?',
      'How do you prioritize features?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['ux-ui-designer', 'frontend-developer', 'product-manager'],
  },
  {
    id: 'tech-ux-2',
    type: 'technical',
    question: 'What is the difference between UX and UI design?',
    followUps: [
      'How do these disciplines work together?',
      'What tools do you use for each?',
      'How do you measure the success of your designs?',
    ],
    difficulty: ['beginner', 'intermediate'],
    forJobs: ['ux-ui-designer'],
  },
  {
    id: 'tech-ux-3',
    type: 'technical',
    question: 'Describe your experience with user research.',
    followUps: [
      'What research methods have you used?',
      'How do you analyze and synthesize research findings?',
      'How do you balance user needs with business goals?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['ux-ui-designer', 'product-manager'],
  },

  // === TECHNICAL QUESTIONS - Product Management ===
  {
    id: 'tech-pm-1',
    type: 'technical',
    question: 'How do you prioritize features on a product roadmap?',
    followUps: [
      'What frameworks do you use for prioritization?',
      'How do you balance technical debt with new features?',
      'How do you handle conflicting stakeholder priorities?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['product-manager', 'project-manager'],
  },
  {
    id: 'tech-pm-2',
    type: 'technical',
    question: 'Describe how you work with engineering teams.',
    followUps: [
      'How do you communicate technical constraints to non-technical stakeholders?',
      'What\'s your approach to sprint planning?',
      'How do you handle scope changes mid-sprint?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['product-manager', 'project-manager'],
  },

  // === TECHNICAL QUESTIONS - Business/Consulting ===
  {
    id: 'tech-biz-1',
    type: 'technical',
    question: 'How do you approach solving a complex business problem?',
    followUps: [
      'What frameworks do you use?',
      'How do you break down the problem?',
      'How do you validate your solution?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['consultant', 'business-analyst', 'financial-analyst'],
  },
  {
    id: 'tech-biz-2',
    type: 'technical',
    question: 'Describe a time when your analysis changed the direction of a project.',
    followUps: [
      'What data did you analyze?',
      'What insights did you uncover?',
      'What was the impact of your recommendation?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['business-analyst', 'financial-analyst', 'consultant'],
  },

  // === TECHNICAL QUESTIONS - Healthcare ===
  {
    id: 'tech-hc-1',
    type: 'technical',
    question: 'How do you prioritize patient care when managing multiple patients?',
    followUps: [
      'What factors influence your prioritization?',
      'How do you handle urgent situations?',
      'How do you communicate priorities to your team?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['nurse', 'medical-assistant', 'physical-therapist'],
  },
  {
    id: 'tech-hc-2',
    type: 'technical',
    question: 'Describe your experience with electronic health records.',
    followUps: [
      'What systems have you used?',
      'How do you ensure accuracy and completeness?',
      'What challenges have you encountered?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['nurse', 'medical-assistant', 'healthcare-administrator'],
  },

  // === TECHNICAL QUESTIONS - Engineering ===
  {
    id: 'tech-eng-1',
    type: 'technical',
    question: 'Describe a challenging engineering problem you solved.',
    followUps: [
      'What was your approach to solving it?',
      'What resources did you use?',
      'What was the outcome?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert'],
    forJobs: ['mechanical-engineer', 'electrical-engineer', 'civil-engineer', 'aerospace-engineer'],
  },
  {
    id: 'tech-eng-2',
    type: 'technical',
    question: 'How do you ensure quality in your engineering work?',
    followUps: [
      'What testing or validation do you perform?',
      'How do you handle design reviews?',
      'What standards do you follow?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['mechanical-engineer', 'electrical-engineer', 'civil-engineer', 'aerospace-engineer'],
  },

  // === SITUATIONAL QUESTIONS ===
  {
    id: 'sit-1',
    type: 'situational',
    question: 'Imagine a customer reports a major issue five minutes before a deadline. What would you do?',
    followUps: [
      'How would you communicate with the customer?',
      'What if the issue requires more time than you have?',
      'How would you balance the deadline with fixing the problem?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
  },
  {
    id: 'sit-2',
    type: 'situational',
    question: 'If you were given a project with unrealistic deadlines, how would you handle it?',
    followUps: [
      'What would you communicate to stakeholders?',
      'How would you prioritize tasks?',
      'What would you be willing to sacrifice?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
  },
  {
    id: 'sit-3',
    type: 'situational',
    question: 'How would you handle a situation where you disagree with your manager\'s decision?',
    followUps: [
      'How would you communicate your concerns?',
      'What if they still disagree with you?',
      'How would you move forward?',
    ],
    difficulty: ['advanced', 'expert'],
    forJobs: ['*'],
  },
  {
    id: 'sit-4',
    type: 'situational',
    question: 'What would you do if you noticed a colleague making a mistake that could affect the project?',
    followUps: [
      'How would you approach the conversation?',
      'What if they don\'t listen to you?',
      'When would you escalate the issue?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced'],
    forJobs: ['*'],
  },
  {
    id: 'sit-5',
    type: 'situational',
    question: 'If you had to learn a new technology quickly for a project, how would you approach it?',
    followUps: [
      'What resources would you use?',
      'How would you apply what you learn?',
      'How would you measure your progress?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['software-engineer', 'frontend-developer', 'backend-developer', 'fullstack-developer', 'ai-ml-engineer'],
  },

  // === PRESSURE QUESTIONS ===
  {
    id: 'press-1',
    type: 'pressure',
    question: 'Why should we hire you instead of other candidates?',
    followUps: [
      'What specific skills do you bring that others might not?',
      'How would you contribute from day one?',
    ],
    difficulty: ['advanced', 'expert'],
    forJobs: ['*'],
  },
  {
    id: 'press-2',
    type: 'pressure',
    question: 'What is your greatest weakness?',
    followUps: [
      'What steps are you taking to improve?',
      'How does this affect your work?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['*'],
  },
  {
    id: 'press-3',
    type: 'pressure',
    question: 'Where do you see yourself failing in this role?',
    followUps: [
      'What challenges do you anticipate?',
      'How would you address them?',
    ],
    difficulty: ['expert'],
    forJobs: ['*'],
  },
  {
    id: 'press-4',
    type: 'pressure',
    question: 'You mentioned improving performance. What measurable improvement did you actually achieve?',
    followUps: [
      'Can you provide specific numbers?',
      'How was this measured?',
      'What was the baseline?',
    ],
    difficulty: ['advanced', 'expert'],
    forJobs: ['*'],
  },
  {
    id: 'press-5',
    type: 'pressure',
    question: 'Your previous answer suggests a contradiction. Can you clarify your actual role?',
    followUps: [
      'What specifically did you do versus what the team did?',
      'How do you account for this discrepancy?',
    ],
    difficulty: ['expert'],
    forJobs: ['*'],
  },

  // === JOB-SPECIFIC QUESTIONS ===
  // Sales
  {
    id: 'job-sales-1',
    type: 'job-specific',
    question: 'Describe your experience with quota achievement.',
    followUps: [
      'What was your average conversion rate?',
      'How did you build your pipeline?',
      'What strategies worked best for you?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['sales-representative'],
  },
  {
    id: 'job-sales-2',
    type: 'job-specific',
    question: 'How do you handle a prospect who is not interested?',
    followUps: [
      'What techniques do you use to re-engage them?',
      'How do you know when to move on?',
    ],
    difficulty: ['intermediate', 'advanced'],
    forJobs: ['sales-representative'],
  },

  // Marketing
  {
    id: 'job-mkt-1',
    type: 'job-specific',
    question: 'Describe a successful marketing campaign you led.',
    followUps: [
      'What was the objective and how did you measure success?',
      'What was your budget and how did you allocate it?',
      'What insights did you gain?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['marketing-manager'],
  },
  {
    id: 'job-mkt-2',
    type: 'job-specific',
    question: 'How do you stay current with marketing trends?',
    followUps: [
      'What channels do you focus on?',
      'How do you decide where to invest?',
    ],
    difficulty: ['beginner', 'intermediate'],
    forJobs: ['marketing-manager'],
  },

  // HR
  {
    id: 'job-hr-1',
    type: 'job-specific',
    question: 'Describe your approach to conducting interviews.',
    followUps: [
      'How do you assess cultural fit?',
      'What questions do you always ask?',
      'How do you avoid bias?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['hr-specialist'],
  },
  {
    id: 'job-hr-2',
    type: 'job-specific',
    question: 'How do you handle a difficult employee situation?',
    followUps: [
      'What is your process for addressing performance issues?',
      'How do you balance employee needs with business needs?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['hr-specialist'],
  },

  // Cybersecurity
  {
    id: 'job-cyber-1',
    type: 'job-specific',
    question: 'What steps would you take if you suspected a security breach?',
    followUps: [
      'How would you contain the breach?',
      'What would you communicate to stakeholders?',
      'How would you prevent future incidents?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['cybersecurity-analyst'],
  },
  {
    id: 'job-cyber-2',
    type: 'job-specific',
    question: 'Describe your experience with security frameworks.',
    followUps: [
      'Which frameworks are you familiar with?',
      'How do you implement compliance requirements?',
    ],
    difficulty: ['intermediate', 'advanced'],
    forJobs: ['cybersecurity-analyst'],
  },

  // Project Manager
  {
    id: 'job-pm-1',
    type: 'job-specific',
    question: 'How do you handle scope creep?',
    followUps: [
      'What processes do you have in place?',
      'How do you communicate changes to stakeholders?',
      'What trade-offs do you negotiate?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['project-manager'],
  },
  {
    id: 'job-pm-2',
    type: 'job-specific',
    question: 'Describe a project that went wrong and how you handled it.',
    followUps: [
      'What went wrong?',
      'What would you do differently?',
      'What did you learn?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['project-manager'],
  },

  // Teacher
  {
    id: 'job-teacher-1',
    type: 'job-specific',
    question: 'How do you handle a student who is struggling?',
    followUps: [
      'What strategies do you use?',
      'How do you communicate with parents?',
      'How do you differentiate instruction?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['teacher'],
  },
  {
    id: 'job-teacher-2',
    type: 'job-specific',
    question: 'Describe your classroom management style.',
    followUps: [
      'What rules do you establish?',
      'How do you handle disruptions?',
      'How do you create a positive learning environment?',
    ],
    difficulty: ['intermediate', 'advanced'],
    forJobs: ['teacher'],
  },

  // Healthcare
  {
    id: 'job-nurse-1',
    type: 'job-specific',
    question: 'How do you handle high-stress situations in patient care?',
    followUps: [
      'Can you give an example?',
      'How do you prioritize when things are chaotic?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['nurse', 'medical-assistant'],
  },
  {
    id: 'job-nurse-2',
    type: 'job-specific',
    question: 'Describe your experience with patient confidentiality.',
    followUps: [
      'What systems have you worked with?',
      'How do you ensure compliance?',
    ],
    difficulty: ['beginner', 'intermediate'],
    forJobs: ['nurse', 'medical-assistant', 'healthcare-administrator'],
  },

  // Graphic Designer
  {
    id: 'job-design-1',
    type: 'job-specific',
    question: 'Walk me through your design process.',
    followUps: [
      'How do you handle creative blocks?',
      'How do you incorporate feedback?',
      'What tools do you use?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['graphic-designer', 'ux-ui-designer'],
  },
  {
    id: 'job-design-2',
    type: 'job-specific',
    question: 'How do you balance creativity with client requirements?',
    followUps: [
      'Can you give an example of a challenging brief?',
      'How do you manage expectations?',
    ],
    difficulty: ['intermediate', 'advanced'],
    forJobs: ['graphic-designer', 'ux-ui-designer'],
  },

  // Customer Service
  {
    id: 'job-cs-1',
    type: 'job-specific',
    question: 'Describe a time you turned an angry customer into a satisfied one.',
    followUps: [
      'What was the issue?',
      'What approach did you take?',
      'What was the outcome?',
    ],
    difficulty: ['beginner', 'intermediate', 'advanced'],
    forJobs: ['customer-service-rep'],
  },
  {
    id: 'job-cs-2',
    type: 'job-specific',
    question: 'How do you handle multiple customer requests simultaneously?',
    followUps: [
      'How do you prioritize?',
      'What tools help you manage your workload?',
    ],
    difficulty: ['beginner', 'intermediate'],
    forJobs: ['customer-service-rep'],
  },

  // Entrepreneur
  {
    id: 'job-entrepreneur-1',
    type: 'job-specific',
    question: 'What motivated you to start your own business?',
    followUps: [
      'What challenges have you faced?',
      'How do you handle uncertainty?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['entrepreneur'],
  },
  {
    id: 'job-entrepreneur-2',
    type: 'job-specific',
    question: 'How do you manage work-life balance as an entrepreneur?',
    followUps: [
      'What strategies have you developed?',
      'How do you prevent burnout?',
    ],
    difficulty: ['intermediate', 'advanced'],
    forJobs: ['entrepreneur'],
  },

  // Restaurant Manager
  {
    id: 'job-restaurant-1',
    type: 'job-specific',
    question: 'How do you handle a conflict between kitchen staff?',
    followUps: [
      'What is your approach to resolving it?',
      'How do you prevent future conflicts?',
    ],
    difficulty: ['intermediate', 'advanced'],
    forJobs: ['restaurant-manager'],
  },
  {
    id: 'job-restaurant-2',
    type: 'job-specific',
    question: 'Describe your approach to inventory management.',
    followUps: [
      'How do you minimize waste?',
      'What systems do you use?',
    ],
    difficulty: ['intermediate'],
    forJobs: ['restaurant-manager'],
  },

  // Journalist
  {
    id: 'job-journalist-1',
    type: 'job-specific',
    question: 'How do you verify information before publishing?',
    followUps: [
      'What sources do you cross-reference?',
      'How do you handle pressure to publish quickly?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['journalist'],
  },
  {
    id: 'job-journalist-2',
    type: 'job-specific',
    question: 'Describe a story you\'re most proud of.',
    followUps: [
      'What was the impact?',
      'What challenges did you face?',
    ],
    difficulty: ['intermediate', 'advanced'],
    forJobs: ['journalist'],
  },

  // Financial Analyst
  {
    id: 'job-fin-1',
    type: 'job-specific',
    question: 'Describe your experience with financial modeling.',
    followUps: [
      'What types of models have you built?',
      'What software do you use?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['financial-analyst'],
  },
  {
    id: 'job-fin-2',
    type: 'job-specific',
    question: 'How do you approach analyzing a company\'s financial health?',
    followUps: [
      'What metrics do you focus on?',
      'How do you account for industry differences?',
    ],
    difficulty: ['intermediate', 'advanced', 'expert'],
    forJobs: ['financial-analyst'],
  },
];

// Get questions for a specific job and difficulty
export const getQuestionsForJob = (
  jobId: string,
  difficulty: Difficulty,
  count: number
): Question[] => {
  const relevantQuestions = QUESTIONS.filter(q => {
    const matchesDifficulty = q.difficulty.includes(difficulty);
    const matchesJob = q.forJobs.includes('*') || q.forJobs.includes(jobId);
    return matchesDifficulty && matchesJob;
  });

  // Shuffle and pick questions
  const shuffled = [...relevantQuestions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

// Get follow-up questions
export const getFollowUp = (
  question: Question,
  previousAnswer: string,
  difficulty: Difficulty
): string | null => {
  if (question.followUps.length === 0) return null;
  
  const difficultyIndex = ['beginner', 'intermediate', 'advanced', 'expert'].indexOf(difficulty);
  
  // Higher difficulty = more likely to ask follow-ups
  const followUpChance = 0.3 + (difficultyIndex * 0.2);
  
  if (Math.random() > followUpChance) return null;
  
  // Pick a random follow-up
  return question.followUps[Math.floor(Math.random() * question.followUps.length)];
};
