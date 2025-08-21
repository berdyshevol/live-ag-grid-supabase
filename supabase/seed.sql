-- Seed data for development environment
-- This file contains sample data to populate the database for testing

-- Sample organization
INSERT INTO public."User" (id, "orgId", email, "fullName", role, "isActive", "createdAt", "updatedAt") VALUES 
('550e8400-e29b-41d4-a716-446655440001', '00000000-0000-0000-0000-000000000000', 'admin@mothership.com', 'Admin User', 'admin', true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440002', '00000000-0000-0000-0000-000000000000', 'manager@mothership.com', 'Manager User', 'manager', true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440003', '00000000-0000-0000-0000-000000000000', 'member@mothership.com', 'Member User', 'member', true, NOW(), NOW());

-- Note: These are sample users for the User table only
-- Auth users would need to be created separately through Supabase Auth