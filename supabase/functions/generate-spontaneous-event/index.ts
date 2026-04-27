import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

export async function fetchAndEncodeImage(url: string) {
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  
  const bytes = new Uint8Array(arrayBuffer);
  let binary = '';
  
  // Process in 8KB chunks. 
  // Large enough to be fast, small enough to bypass call stack & memory limits!
  const chunkSize = 8192; 
  for (let i = 0; i < bytes.length; i += chunkSize) {
    // Grab a safe-sized slice of the array
    const chunk = bytes.subarray(i, i + chunkSize);
    
    // Spread the small chunk safely
    binary += String.fromCharCode(...chunk);
  }
  
  const base64 = btoa(binary);
  const mimeType = url.toLowerCase().endsWith('png') ? 'image/png' : 'image/jpeg';
  
  return {
    inlineData: {
      data: base64,
      mimeType: mimeType
    }
  };
}


export async function handleRequest(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, 
      status: 405 
    });
  }

  try {
    const { lat, lng } = await req.json();

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
          detectSessionInUrl: false
        }
      }
    );

    const originCoords = `POINT(${lng} ${lat})`;

    const { data: images, error: rpcError } = await supabaseAdmin.rpc('get_nearby_images', {
      origin_coords: originCoords,
      radius_meters: 50,
      limit_count: 3
    });

    if (rpcError) {
      console.error("CRITICAL POSTGRES ERROR:", rpcError);
      throw new Error(`Database Error: ${rpcError.message}`);
    }

    if (!images || images.length === 0) {
      console.log(`No images found within 50m of ${lat}, ${lng}`);
      throw new Error("No images found nearby");
    }

    console.log(`Found ${images.length} nearby images! Sending to Gemini...`);

    const geminiImageParts = await Promise.all(
      images.map((img: { image_url: string }) => fetchAndEncodeImage(img.image_url))
    );

    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`;

    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: "Analyze these photos taken at a college campus right now. Determine what spontaneous event is happening. Reply STRICTLY with a JSON object containing a 'title' (max 4 words, e.g., 'Impromptu Volleyball') and a 'type' (must be one of: 'social', 'sports', 'photo', 'club'). Do not include markdown formatting or backticks." },
            ...geminiImageParts
          ]
        }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: "application/json" 
        }
      })
    });

    const geminiData = await geminiResponse.json();

    // Check if Gemini returned a valid response or if it was blocked
    if (!geminiData.candidates || geminiData.candidates.length === 0) {
      console.error("Gemini API Error or Safety Block:", JSON.stringify(geminiData));
      throw new Error("AI analysis failed. The images may have triggered a safety filter or the API is unavailable.");
    }

    const resultText = geminiData.candidates[0].content.parts[0].text;
    
    // Guardrail: Ensure the text parses correctly into JSON
    let eventDetails;
    try {
      eventDetails = JSON.parse(resultText);
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", resultText);
      throw new Error("AI returned malformed data.");
    }

    const { data: newDbEvent, error: insertError } = await supabaseAdmin
      .from('global_events')
      .insert({
        title: eventDetails.title,
        event_type: eventDetails.type,
        event_coords: originCoords, 
        starts_at: new Date().toISOString(), 
        points_value: 100 
      })
      .select()
      .single();

    if (insertError) throw insertError;

    return new Response(JSON.stringify({ success: true, eventDetails: newDbEvent }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Spontaneous Event Error:', error);
    
    // Safely type-check the error to satisfy strict TypeScript rules
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
}

// Pass the extracted function directly to Deno.serve
Deno.serve(handleRequest);