CREATE TABLE IF NOT EXISTS applications (
  id SERIAL PRIMARY KEY,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN
    ('applied','screening','interview','offer','rejected')),
  applied_on DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT
);

INSERT INTO applications (company, role, status, applied_on, notes) VALUES
 ('Acme Corp',   'Full-Stack Engineer', 'interview', CURRENT_DATE - 12, 'Round 2 pending'),
 ('Globex',      'Backend Developer',   'applied',   CURRENT_DATE - 3,  NULL),
 ('Initech',     'AI Eval Engineer',    'screening', CURRENT_DATE - 8,  'Recruiter call done'),
 ('Umbrella',    'React Developer',     'rejected',  CURRENT_DATE - 20, NULL),
 ('Hooli',       'Software Engineer',   'interview', CURRENT_DATE - 15, 'Waiting for feedback');
