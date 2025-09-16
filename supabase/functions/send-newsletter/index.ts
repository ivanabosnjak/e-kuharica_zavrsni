import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

Deno.serve(async (req: Request) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey, x-client-info',
  };

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // Enhanced environment variable checking
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const sendgridKey = Deno.env.get('SENDGRID_API_KEY');
  
  console.log('Environment check:');
  console.log('SUPABASE_URL:', supabaseUrl ? 'OK' : 'MISSING');
  console.log('SUPABASE_KEY:', supabaseKey ? 'OK' : 'MISSING');
  console.log('SENDGRID_KEY:', sendgridKey ? 'OK' : 'MISSING');

  if (!supabaseUrl || !supabaseKey || !sendgridKey) {
    return new Response(
      JSON.stringify({ 
        error: 'Missing required environment variables',
        missing: {
          supabaseUrl: !supabaseUrl,
          supabaseKey: !supabaseKey,
          sendgridKey: !sendgridKey
        }
      }), 
      { status: 500, headers: corsHeaders }
    );
  }

  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
  }

  try {
    // Get authorization header if present
    const authHeader = req.headers.get('Authorization');
    console.log('Auth header present:', !!authHeader);

    // Parse request body
    let requestBody;
    try {
      requestBody = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON in request body' }), 
        { status: 400, headers: corsHeaders }
      );
    }

    const { subject, content } = requestBody;

    if (!subject || !content) {
      return new Response(
        JSON.stringify({ error: 'Missing subject or content in request' }), 
        { status: 400, headers: corsHeaders }
      );
    }

    // Create Supabase client with service role key (bypasses RLS)
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    console.log('Fetching subscribers...');
    const { data: users, error } = await supabase
      .from('CONTACT')
      .select('id, email')
      .eq('is_subscribed', true);

    if (error) {
      console.error('Supabase error:', error);
      throw new Error(`Database error: ${error.message}`);
    }

    if (!users || users.length === 0) {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'No subscribers found',
          count: 0 
        }), 
        { status: 200, headers: corsHeaders }
      );
    }

    console.log(`Found ${users.length} subscribers`);

    // Create individual emails for better personalization (same structure as working test)
    const personalizedEmails = users.map((user: { id: string; email: string }) => ({
      personalizations: [{
        to: [{ email: user.email }],
        subject: subject,
      }],
      from: { 
        email: 'ekuharica.zavrsni@gmail.com', 
        name: 'E-kuharica' 
      },
      content: [{
        type: 'text/html',
        value: `${content}<br/><br/>Želite otkazati pretplatu? Kliknite <a href="https://localhost:3000/otkazi-pretplatu?id=${user.id}">ovdje</a>.`
      }]
    }));

    console.log('Sending emails via SendGrid...');
    console.log(`Prepared ${personalizedEmails.length} emails`);
    
    // Send emails individually (same approach as working test)
    const results = await Promise.allSettled(
      personalizedEmails.map(async (emailData, index) => {
        console.log(`Sending email ${index + 1}/${personalizedEmails.length} to ${users[index].email}`);
        
        const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${sendgridKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(emailData),
        });

        if (!res.ok) {
          const errorText = await res.text();
          console.error(`SendGrid error for email ${index + 1}:`, {
            status: res.status,
            statusText: res.statusText, 
            email: users[index].email,
            error: errorText
          });
          throw new Error(`SendGrid error for ${users[index].email}: ${res.status} - ${errorText}`);
        }

        console.log(`Email ${index + 1} sent successfully to ${users[index].email}`);
        return { success: true, email: users[index].email };
      })
    );

    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    console.log(`Email sending completed. Success: ${successful}, Failed: ${failed}`);

    if (failed > 0) {
      const failures = results
        .filter(r => r.status === 'rejected')
        .map(r => (r as PromiseRejectedResult).reason.message);
      
      console.error('Failed emails:', failures);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Newsletter sent successfully`,
        stats: {
          total: users.length,
          successful,
          failed
        }
      }), 
      { status: 200, headers: corsHeaders }
    );

  } catch (err) {
    console.error('Function error:', err);
    return new Response(
      JSON.stringify({ 
        error: (err as Error).message,
        stack: (err as Error).stack 
      }), 
      { status: 500, headers: corsHeaders }
    );
  }
});