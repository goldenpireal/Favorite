import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
// Using the official Node web-push library, now natively supported by Supabase
import webpush from 'npm:web-push@3.6.7'

serve(async (req) => {
  try {
    const payload = await req.json()
    const { record, type, table } = payload
    
    console.log("Webhook received:", type, table)

    if (type !== 'INSERT' || table !== 'notifications') {
      return new Response(JSON.stringify({ error: 'Invalid webhook payload' }), { status: 400 })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const userId = record.user_id
    const notificationType = record.type

    // 1. Get the user's push subscriptions
    const { data: subs, error: subError } = await supabase
      .from('push_subscriptions')
      .select('*')
      .eq('user_id', userId)

    if (subError || !subs || subs.length === 0) {
      console.log("No subscriptions found for user:", userId)
      return new Response(JSON.stringify({ message: 'No subscriptions found' }), { status: 200 })
    }

    // 2. Customize the message
    let title = 'Favorite'
    let body = 'You have a new notification.'
    let url = '/'

    if (notificationType === 'favorited') {
      body = 'Someone favorited your message!'
      url = '/inbox'
    } else if (notificationType === 'dm_accepted') {
      body = 'They accepted your chat request!'
      url = `/chat/${record.payload?.target_id}`
    } else if (notificationType === 'dm_received') {
      body = 'You received a new direct message!'
      url = `/chat/${record.payload?.target_id}`
    } else if (notificationType === 'delivered') {
      body = 'Your message reached a stranger.'
      url = '/queue'
    }

    // 3. Configure VAPID details
    const vapidKeys = {
      publicKey: Deno.env.get('VAPID_PUBLIC_KEY')!,
      privateKey: Deno.env.get('VAPID_PRIVATE_KEY')!,
    }
    const vapidSubject = Deno.env.get('VAPID_SUBJECT') || 'mailto:test@example.com'
    
    webpush.setVapidDetails(vapidSubject, vapidKeys.publicKey, vapidKeys.privateKey)

    // 4. Send the push notification
    const results = []
    for (const sub of subs) {
      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.p256dh,
          auth: sub.auth,
        },
      }
      try {
        await webpush.sendNotification(
          pushSubscription,
          JSON.stringify({ title, body, url })
        )
        results.push({ endpoint: sub.endpoint, status: 'success' })
        console.log("Push sent successfully to:", sub.endpoint)
      } catch (err) {
        results.push({ endpoint: sub.endpoint, status: 'failed', error: err.message })
        console.error("Push failed for:", sub.endpoint, err.message)
      }
    }

    return new Response(JSON.stringify({ results }), { status: 200 })
    
  } catch (error) {
    console.error("Fatal Function Error:", error.message)
    return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  }
})