import { Job } from '@/types';

export const JOBS: Job[] = [
  // Technology
  {
    id: 'software-engineer',
    title: 'Software Engineer',
    category: 'technology',
    description: 'Design, develop, and maintain software applications',
    keywords: ['programming', 'coding', 'software', 'development', 'algorithms', 'debugging'],
  },
  {
    id: 'frontend-developer',
    title: 'Frontend Developer',
    category: 'technology',
    description: 'Build user interfaces and web experiences',
    keywords: ['react', 'vue', 'javascript', 'css', 'html', 'ui', 'ux', 'responsive'],
  },
  {
    id: 'backend-developer',
    title: 'Backend Developer',
    category: 'technology',
    description: 'Server-side development and database management',
    keywords: ['api', 'database', 'server', 'node', 'python', 'sql', 'microservices'],
  },
  {
    id: 'fullstack-developer',
    title: 'Full-Stack Developer',
    category: 'technology',
    description: 'Work across both frontend and backend systems',
    keywords: ['frontend', 'backend', 'fullstack', 'javascript', 'react', 'node'],
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    category: 'technology',
    description: 'Analyze data to extract insights and build models',
    keywords: ['python', 'machine learning', 'statistics', 'data analysis', 'ml', 'ai'],
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    category: 'technology',
    description: 'Interpret data and create reports',
    keywords: ['excel', 'sql', 'visualization', 'reporting', 'analytics', 'tables'],
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity Analyst',
    category: 'technology',
    description: 'Protect systems from security threats',
    keywords: ['security', 'cyber', 'firewall', 'penetration', 'vulnerabilities', 'network'],
  },
  {
    id: 'ai-ml-engineer',
    title: 'AI/ML Engineer',
    category: 'technology',
    description: 'Build artificial intelligence and machine learning systems',
    keywords: ['ai', 'ml', 'neural', 'deep learning', 'tensorflow', 'pytorch', 'model'],
  },
  {
    id: 'it-support-specialist',
    title: 'IT Support Specialist',
    category: 'technology',
    description: 'Provide technical support and troubleshooting',
    keywords: ['support', 'troubleshooting', 'hardware', 'software', 'networking'],
  },
  {
    id: 'product-manager',
    title: 'Product Manager',
    category: 'technology',
    description: 'Lead product development and strategy',
    keywords: ['product', 'roadmap', 'strategy', 'stakeholders', 'agile', 'scrum'],
  },
  {
    id: 'ux-ui-designer',
    title: 'UX/UI Designer',
    category: 'technology',
    description: 'Design user experiences and interfaces',
    keywords: ['design', 'ux', 'ui', 'figma', 'wireframe', 'prototype', 'user research'],
  },

  // Business
  {
    id: 'business-analyst',
    title: 'Business Analyst',
    category: 'business',
    description: 'Analyze business processes and requirements',
    keywords: ['business', 'analysis', 'requirements', 'process', 'stakeholders'],
  },
  {
    id: 'marketing-manager',
    title: 'Marketing Manager',
    category: 'business',
    description: 'Develop and execute marketing strategies',
    keywords: ['marketing', 'campaign', 'branding', 'social media', 'seo', 'content'],
  },
  {
    id: 'sales-representative',
    title: 'Sales Representative',
    category: 'business',
    description: 'Drive revenue through customer relationships',
    keywords: ['sales', 'crm', 'negotiation', 'closing', 'prospecting', 'pipeline'],
  },
  {
    id: 'financial-analyst',
    title: 'Financial Analyst',
    category: 'business',
    description: 'Analyze financial data and markets',
    keywords: ['finance', 'excel', 'modeling', 'analysis', 'investment', 'budget'],
  },
  {
    id: 'consultant',
    title: 'Consultant',
    category: 'business',
    description: 'Provide expert advice to solve business problems',
    keywords: ['consulting', 'strategy', 'problem solving', 'analysis', 'recommendations'],
  },
  {
    id: 'hr-specialist',
    title: 'Human Resources Specialist',
    category: 'business',
    description: 'Manage recruitment, onboarding, and employee relations',
    keywords: ['hr', 'recruiting', 'hiring', 'onboarding', 'benefits', 'compliance'],
  },
  {
    id: 'project-manager',
    title: 'Project Manager',
    category: 'business',
    description: 'Lead projects from initiation to completion',
    keywords: ['project', 'pmp', 'scrum', 'agile', 'timeline', 'budget', 'stakeholders'],
  },
  {
    id: 'operations-manager',
    title: 'Operations Manager',
    category: 'business',
    description: 'Optimize organizational processes and efficiency',
    keywords: ['operations', 'process', 'efficiency', 'logistics', 'supply chain'],
  },

  // Healthcare
  {
    id: 'nurse',
    title: 'Nurse',
    category: 'healthcare',
    description: 'Provide patient care and support',
    keywords: ['patient', 'care', 'medical', 'clinical', 'vitals', 'treatment'],
  },
  {
    id: 'medical-assistant',
    title: 'Medical Assistant',
    category: 'healthcare',
    description: 'Support medical staff and patients',
    keywords: ['clinical', 'administrative', 'patient', 'vitals', 'scheduling'],
  },
  {
    id: 'physical-therapist',
    title: 'Physical Therapist',
    category: 'healthcare',
    description: 'Help patients recover mobility and function',
    keywords: ['rehabilitation', 'therapy', 'exercise', 'mobility', 'patient care'],
  },
  {
    id: 'healthcare-administrator',
    title: 'Healthcare Administrator',
    category: 'healthcare',
    description: 'Manage healthcare facilities and operations',
    keywords: ['administration', 'healthcare', 'management', 'compliance', 'operations'],
  },

  // Engineering
  {
    id: 'mechanical-engineer',
    title: 'Mechanical Engineer',
    category: 'engineering',
    description: 'Design and develop mechanical systems',
    keywords: ['mechanical', 'cad', 'design', 'manufacturing', 'thermodynamics'],
  },
  {
    id: 'electrical-engineer',
    title: 'Electrical Engineer',
    category: 'engineering',
    description: 'Design and implement electrical systems',
    keywords: ['electrical', 'circuit', 'power', 'electronics', 'schematics'],
  },
  {
    id: 'civil-engineer',
    title: 'Civil Engineer',
    category: 'engineering',
    description: 'Design infrastructure and construction projects',
    keywords: ['civil', 'structural', 'construction', 'infrastructure', 'autocad'],
  },
  {
    id: 'aerospace-engineer',
    title: 'Aerospace Engineer',
    category: 'engineering',
    description: 'Design aircraft and spacecraft',
    keywords: ['aerospace', 'aviation', 'propulsion', 'aerodynamics', 'systems'],
  },

  // Other
  {
    id: 'teacher',
    title: 'Teacher',
    category: 'other',
    description: 'Educate students in various subjects',
    keywords: ['education', 'teaching', 'curriculum', 'classroom', 'student learning'],
  },
  {
    id: 'journalist',
    title: 'Journalist',
    category: 'other',
    description: 'Research and report news stories',
    keywords: ['writing', 'reporting', 'research', 'interviewing', 'news'],
  },
  {
    id: 'graphic-designer',
    title: 'Graphic Designer',
    category: 'other',
    description: 'Create visual content and designs',
    keywords: ['design', 'creative', 'adobe', 'branding', 'typography', 'visual'],
  },
  {
    id: 'customer-service-rep',
    title: 'Customer Service Representative',
    category: 'other',
    description: 'Assist customers with inquiries and issues',
    keywords: ['customer', 'service', 'support', 'communication', 'problem solving'],
  },
  {
    id: 'restaurant-manager',
    title: 'Restaurant Manager',
    category: 'other',
    description: 'Oversee restaurant operations and staff',
    keywords: ['restaurant', 'management', 'food service', 'staff', 'operations'],
  },
  {
    id: 'entrepreneur',
    title: 'Entrepreneur',
    category: 'other',
    description: 'Start and grow new business ventures',
    keywords: ['business', 'startup', 'leadership', 'innovation', 'strategy', 'growth'],
  },
];

export const getJobsByCategory = () => {
  const categories: Record<string, Job[]> = {};
  JOBS.forEach(job => {
    if (!categories[job.category]) {
      categories[job.category] = [];
    }
    categories[job.category].push(job);
  });
  return categories;
};

export const getJobById = (id: string): Job | undefined => {
  return JOBS.find(job => job.id === id);
};

export const CATEGORY_LABELS: Record<string, string> = {
  technology: '💻 Technology',
  business: '💼 Business',
  healthcare: '🏥 Healthcare',
  engineering: '⚙️ Engineering',
  other: '📋 Other',
};
