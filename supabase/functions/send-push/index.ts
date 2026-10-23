import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
// Import the Deno-compatible web-push library via npm specifier
import webpush from 'npm:web-push-browser'

serve(async (req) => {
  const payload = await req.json()
  const { record, type, table } = payload
  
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
    url = `/chat/${record.payload.target_id}`
  } else if (notificationType === 'delivered') {
    body = 'Your message reached a stranger.'
    url = '/queue'
  }

  // 3. Configure VAPID details
  const vapidKeys = {
    publicKey: Deno.env.get('VAPID_PUBLIC_KEY')!,
    privateKey: Deno.env.get('VAPID_PRIVATE_KEY')!,
  }
  const vapidSubject = Deno.env.get('VAPID_SUBJECT') || 'mailto:your-email@example.com'
  
  // Set VAPID details globally (standard API for web-push libraries)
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
    } catch (err) {
      results.push({ endpoint: sub.endpoint, status: 'failed', error: err.message })
    }
  }

  return new Response(JSON.stringify({ results }), { status: 200 })
})