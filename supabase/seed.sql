-- Seed data for development

-- Insert sample influencers
INSERT INTO influencers (profile_url, display_name, active) VALUES
  ('https://www.linkedin.com/in/satyanadella/', 'Satya Nadella', TRUE),
  ('https://www.linkedin.com/in/jeffweiner08/', 'Jeff Weiner', TRUE),
  ('https://www.linkedin.com/in/williamhgates/', 'Bill Gates', TRUE),
  ('https://www.linkedin.com/in/simonbsinek/', 'Simon Sinek', TRUE),
  ('https://www.linkedin.com/in/adammgrant/', 'Adam Grant', TRUE)
ON CONFLICT (profile_url) DO NOTHING;

-- Insert sample keywords
INSERT INTO keywords (term, active) VALUES
  ('artificial intelligence', TRUE),
  ('leadership', TRUE),
  ('product management', TRUE),
  ('startup', TRUE),
  ('remote work', TRUE),
  ('web3', TRUE),
  ('climate tech', TRUE),
  ('diversity and inclusion', TRUE)
ON CONFLICT (term) DO NOTHING;

-- Note: Posts, claims, and fetch_logs will be populated by the ingestion system
