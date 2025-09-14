import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Fetch pending notifications that are scheduled to be sent
    const { data: notifications, error: fetchError } = await supabase
      .from('notifications')
      .select('id, user_id, notification_type, scheduled_for')
      .eq('status', 'pending')
      .lte('scheduled_for', new Date().toISOString())
      .limit(50); // Process up to 50 notifications at a time

    if (fetchError) {
      console.error('Error fetching notifications:', fetchError);
      return new Response(JSON.stringify({ error: 'Failed to fetch notifications' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!notifications || notifications.length === 0) {
      return new Response(JSON.stringify({ 
        message: 'No pending notifications to process',
        processed: 0
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Processing ${notifications.length} notifications`);

    // Process each notification
    const results = await Promise.allSettled(
      notifications.map(async (notification) => {
        try {
          // Call the send-notification function
          const response = await supabase.functions.invoke('send-notification', {
            body: { notificationId: notification.id }
          });

          if (response.error) {
            console.error(`Error processing notification ${notification.id}:`, response.error);
            return { success: false, id: notification.id, error: response.error };
          }

          console.log(`Successfully processed notification ${notification.id}`);
          return { success: true, id: notification.id };
        } catch (error) {
          console.error(`Error processing notification ${notification.id}:`, error);
          return { success: false, id: notification.id, error: error.message };
        }
      })
    );

    // Count successes and failures
    const successful = results.filter(
      (result): result is PromiseFulfilledResult<{ success: true; id: string }> => 
        result.status === 'fulfilled' && result.value.success
    ).length;

    const failed = results.length - successful;

    console.log(`Processed ${notifications.length} notifications: ${successful} successful, ${failed} failed`);

    return new Response(JSON.stringify({ 
      message: `Processed ${notifications.length} notifications`,
      successful,
      failed,
      processed: notifications.length
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in process-notifications function:', error);
    
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});