import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log("--- NEW REQUEST RECEIVED ---")
    
    const { text } = await req.json()
    console.log("Text to moderate:", text)

    const apiKey = Deno.env.get('OPENAI_API_KEY')
    if (!apiKey) {
      console.error("ERROR: OPENAI_API_KEY is missing from secrets!")
      throw new Error('OpenAI API key is not configured.')
    }
    console.log("API Key found. Sending to OpenAI...")

    const response = await fetch('https://api.openai.com/v1/moderations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        input: text,
        model: 'omni-moderation-latest'
      }),
    })

    const data = await response.json()
    console.log("OpenAI Response Status:", response.status)

    if (!response.ok) {
      console.error("OpenAI Error:", data)
      throw new Error(data.error?.message || 'OpenAI API request failed')
    }

    console.log("Successfully moderated. Result:", data.results[0].flagged)
    return new Response(JSON.stringify(data.results[0]), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error: any) { 
    console.error("Caught Error in Function:", error.message)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
