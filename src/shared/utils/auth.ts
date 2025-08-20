import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export interface AuthContext {
  orgId: string;
  userId: string;
  email: string;
  role?: string;
}

export async function getAuthContext(): Promise<AuthContext> {
  const supabase = createRouteHandlerClient({ cookies });
  
  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (error || !session?.user) {
    throw new Error('Unauthorized: Please log in');
  }

  // Option A: Get orgId from JWT metadata (set during signup/login)
  let orgId = session.user.user_metadata?.org_id || session.user.app_metadata?.org_id;
  let role = session.user.user_metadata?.role;
  
  if (!orgId) {
    // Option B: Query user profile table for orgId
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('org_id, role')
      .eq('user_id', session.user.id)
      .single();
    
    if (profileError || !profile?.org_id) {
      throw new Error('User not associated with any organization');
    }
    
    orgId = profile.org_id;
    role = profile.role;
  }

  return {
    orgId,
    userId: session.user.id,
    email: session.user.email!,
    role,
  };
}