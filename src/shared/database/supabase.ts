"use client";
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export const supabase = createClientComponentClient();

// Helper to get current user context on client
export async function getCurrentUserContext() {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session?.user) {
    throw new Error('Not authenticated');
  }

  // Get orgId from user metadata or profile
  let orgId = session.user.user_metadata?.org_id || session.user.app_metadata?.org_id;
  let role = session.user.user_metadata?.role;
  
  if (!orgId) {
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('org_id, role')
      .eq('user_id', session.user.id)
      .single();
    
    orgId = profile?.org_id;
    role = profile?.role;
  }

  return {
    orgId,
    userId: session.user.id,
    email: session.user.email!,
    role,
  };
}