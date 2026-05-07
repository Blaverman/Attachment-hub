-- Attachment Hub Database Schema
-- Run this script to create all necessary tables

-- Users table (both students and employers)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'employer', 'admin') NOT NULL,
  email_verified BOOLEAN DEFAULT FALSE,
  verification_token VARCHAR(255),
  verification_expires DATETIME,
  reset_token VARCHAR(255),
  reset_expires DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
);

-- Student profiles
CREATE TABLE IF NOT EXISTS student_profiles (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  date_of_birth DATE,
  gender ENUM('male', 'female', 'other', 'prefer_not_to_say'),
  address TEXT,
  city VARCHAR(100),
  country VARCHAR(100),
  profile_image_url TEXT,
  bio TEXT,
  university VARCHAR(255),
  degree VARCHAR(255),
  field_of_study VARCHAR(255),
  graduation_year INT,
  gpa DECIMAL(3,2),
  skills JSON,
  languages JSON,
  certifications JSON,
  work_experience JSON,
  portfolio_url TEXT,
  linkedin_url TEXT,
  github_url TEXT,
  resume_url TEXT,
  availability_status ENUM('available', 'not_available', 'open_to_offers') DEFAULT 'available',
  preferred_locations JSON,
  preferred_industries JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_gpa (gpa),
  INDEX idx_availability (availability_status)
);

-- Employer profiles
CREATE TABLE IF NOT EXISTS employer_profiles (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) UNIQUE NOT NULL,
  company_name VARCHAR(255) NOT NULL,
  company_logo_url TEXT,
  industry VARCHAR(100),
  company_size ENUM('1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'),
  founded_year INT,
  website VARCHAR(255),
  description TEXT,
  headquarters_city VARCHAR(100),
  headquarters_country VARCHAR(100),
  contact_person_name VARCHAR(200),
  contact_person_title VARCHAR(100),
  contact_phone VARCHAR(20),
  linkedin_url TEXT,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_industry (industry),
  INDEX idx_verified (verified)
);

-- Opportunities (internships/attachments)
CREATE TABLE IF NOT EXISTS opportunities (
  id VARCHAR(36) PRIMARY KEY,
  employer_id VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  requirements TEXT,
  responsibilities TEXT,
  industry VARCHAR(100),
  location_type ENUM('onsite', 'remote', 'hybrid') DEFAULT 'onsite',
  city VARCHAR(100),
  country VARCHAR(100),
  duration_months INT,
  start_date DATE,
  end_date DATE,
  compensation_type ENUM('paid', 'unpaid', 'stipend') DEFAULT 'unpaid',
  compensation_amount DECIMAL(10,2),
  compensation_currency VARCHAR(10) DEFAULT 'USD',
  positions_available INT DEFAULT 1,
  positions_filled INT DEFAULT 0,
  required_skills JSON,
  preferred_skills JSON,
  min_gpa DECIMAL(3,2),
  required_education_level ENUM('high_school', 'undergraduate', 'graduate', 'any') DEFAULT 'any',
  application_deadline DATE,
  status ENUM('draft', 'active', 'paused', 'closed', 'filled') DEFAULT 'draft',
  views_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (employer_id) REFERENCES employer_profiles(id) ON DELETE CASCADE,
  INDEX idx_employer_id (employer_id),
  INDEX idx_status (status),
  INDEX idx_industry (industry),
  INDEX idx_location (city, country),
  INDEX idx_deadline (application_deadline)
);

-- Applications
CREATE TABLE IF NOT EXISTS applications (
  id VARCHAR(36) PRIMARY KEY,
  opportunity_id VARCHAR(36) NOT NULL,
  student_id VARCHAR(36) NOT NULL,
  cover_letter TEXT,
  additional_documents JSON,
  answers JSON,
  status ENUM('pending', 'reviewed', 'shortlisted', 'interview_scheduled', 'interviewed', 'selected', 'waitlisted', 'rejected', 'withdrawn') DEFAULT 'pending',
  match_score DECIMAL(5,2),
  gpa_score DECIMAL(5,2),
  skills_score DECIMAL(5,2),
  experience_score DECIMAL(5,2),
  employer_notes TEXT,
  interview_date DATETIME,
  interview_type ENUM('in_person', 'video', 'phone'),
  interview_link TEXT,
  offer_letter_url TEXT,
  offer_extended_at DATETIME,
  offer_accepted_at DATETIME,
  offer_rejected_at DATETIME,
  rejection_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
  UNIQUE KEY unique_application (opportunity_id, student_id),
  INDEX idx_opportunity_id (opportunity_id),
  INDEX idx_student_id (student_id),
  INDEX idx_status (status),
  INDEX idx_match_score (match_score)
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  type ENUM('application_received', 'application_status', 'interview_scheduled', 'offer_received', 'new_opportunity', 'message', 'system') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  read_status BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_read_status (read_status),
  INDEX idx_created_at (created_at)
);

-- Chat messages (for AI chatbot)
CREATE TABLE IF NOT EXISTS chat_messages (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  role ENUM('user', 'assistant') NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
);

-- Analytics events
CREATE TABLE IF NOT EXISTS analytics_events (
  id VARCHAR(36) PRIMARY KEY,
  event_type VARCHAR(100) NOT NULL,
  user_id VARCHAR(36),
  opportunity_id VARCHAR(36),
  application_id VARCHAR(36),
  metadata JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_event_type (event_type),
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
);

-- Saved opportunities (students bookmarking opportunities)
CREATE TABLE IF NOT EXISTS saved_opportunities (
  id VARCHAR(36) PRIMARY KEY,
  student_id VARCHAR(36) NOT NULL,
  opportunity_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE,
  UNIQUE KEY unique_saved (student_id, opportunity_id),
  INDEX idx_student_id (student_id)
);
