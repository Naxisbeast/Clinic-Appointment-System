import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.1';
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

interface NotificationRequest {
  notificationId: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { notificationId }: NotificationRequest = await req.json();

    // Fetch the notification details
    const { data: notification, error: notificationError } = await supabase
      .from('notifications')
      .select('*')
      .eq('id', notificationId)
      .single();
    
    if (notificationError || !notification) {
      console.error('Error fetching notification:', notificationError);
      return new Response(JSON.stringify({ error: 'Notification not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Fetch the user profile separately
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('email, full_name, notification_preferences')
      .eq('id', notification.user_id)
      .single();

    if (profileError || !profile) {
      console.error('Error fetching user profile:', profileError);
      return new Response(JSON.stringify({ error: 'User profile not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check if user has email notifications enabled
    const preferences = profile.notification_preferences;
    if (!preferences?.email) {
      console.log('User has disabled email notifications');
      
      // Mark as sent (but skipped)
      await supabase
        .from('notifications')
        .update({ 
          status: 'skipped',
          sent_at: new Date().toISOString()
        })
        .eq('id', notificationId);

      return new Response(JSON.stringify({ message: 'Notification skipped - user preference' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Send email notification
    const emailResponse = await resend.emails.send({
      from: 'HealthCare <healthcare@resend.dev>',
      to: [profile.email],
      subject: notification.email_subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h1 style="color: #1e40af; margin: 0;">HealthCare Notification</h1>
          </div>
          
          <div style="padding: 20px; background-color: white; border-radius: 8px; border: 1px solid #e2e8f0;">
            <h2 style="color: #334155; margin-top: 0;">${notification.email_subject}</h2>
            <p style="color: #64748b; line-height: 1.6;">${notification.email_body}</p>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
              <p style="color: #94a3b8; font-size: 14px; margin: 0;">
                This is an automated message from your HealthCare system. 
                Please do not reply to this email.
              </p>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 20px;">
            <p style="color: #94a3b8; font-size: 12px;">
              © ${new Date().getFullYear()} HealthCare System. All rights reserved.
            </p>
          </div>
        </div>
      `,
    });

    if (emailResponse.error) {
      console.error('Error sending email:', emailResponse.error);
      
      // Mark as failed
      await supabase
        .from('notifications')
        .update({ 
          status: 'failed',
          sent_at: new Date().toISOString()
        })
        .eq('id', notificationId);

      return new Response(JSON.stringify({ error: 'Failed to send email' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Mark notification as sent
    await supabase
      .from('notifications')
      .update({ 
        status: 'sent',
        sent_at: new Date().toISOString()
      })
      .eq('id', notificationId);

    console.log('Email sent successfully:', emailResponse);

    return new Response(JSON.stringify({ 
      success: true, 
      messageId: emailResponse.data?.id 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in send-notification function:', error);
    
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});