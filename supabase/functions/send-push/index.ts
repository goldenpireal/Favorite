import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'

serve(async (req) => {
  try {
    const payload = await req.json()
    console.log("1. Payload received:", JSON.stringify(payload))
    
    const { record, type, table } = payload
    
    if (type !== 'INSERT' || table !== 'notifications') {
      console.log("2. Invalid payload type")
      return new Response(JSON.stringify({ error: 'Invalid webhook payload' }), { status: 400 })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const userId = record.user_id
    const notificationType = record.type

    console.log("3. Looking for subscriptions for user:", userId)

    const { data: subs, error: subError } = await supabase
      .from('push_subscriptions')
      .select('*')
      .eq('user_id', userId)

    if (subError) console.log("4. DB Error:", subError)
    
    if (!subs || subs.length === 0) {
      console.log("4. No subscriptions found in database.")
      return new Response(JSON.stringify({ message: 'No subscriptions found' }), { status: 200 })
    }

    console.log(`5. Found ${subs.length} subscription(s). Preparing VAPID...`)

    // Customize the message
    let title = 'Favorite'
    let body = 'You have a new notification.'
    let url = '/'

    if (notificationType === 'favorited') {
      body = 'Someone favorited your message!'
      url = '/inbox'
    } else if (notificationType === 'dm_received') {
      body = 'You received a new direct message!'
      url = `/chat/${record.payload?.target_id}`
    } else if (notificationType === 'dm_accepted') {
      body = 'They accepted your chat request!'
      url = `/chat/${record.payload?.target_id}`
    }

    const vapidKeys = {
      publicKey: Deno.env.get('VAPID_PUBLIC_KEY')!,
      privateKey: Deno.env.get('VAPID_PRIVATE_KEY')!,
    }
    const vapidSubject = Deno.env.get('VAPID_SUBJECT') || 'mailto:test@example.com'
    
    if (!vapidKeys.publicKey || !vapidKeys.privateKey) {
      console.log("6. ERROR: VAPID keys missing from environment!")
      return new Response(JSON.stringify({ error: 'VAPID keys missing' }), { status: 500 })
    }

    webpush.setVapidDetails(vapidSubject, vapidKeys.publicKey, vapidKeys.privateKey)

    console.log("7. Sending push notifications...")

    const results = []
    for (const sub of subs) {
      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: { p256dh: sub.p256dh, auth: sub.auth },
      }
      try {
        await webpush.sendNotification(
          pushSubscription,
          JSON.stringify({ title, body, url })
        )
        console.log("8. Push sent successfully to:", sub.endpoint)
        results.push({ status: 'success' })
      } catch (err) {
        console.log("8. Push failed for:", sub.endpoint, "Error:", err.message)
        results.push({ status: 'failed', error: err.message })
      }
    }

    return new Response(JSON.stringify({ results }), { status: 200 })
    
  } catch (error: any) {
    console.log("FATAL ERROR:", error.message)
    return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  }
})