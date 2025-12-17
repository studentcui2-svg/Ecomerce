# Quick Fix: Stripe Webhook Setup (5 Minutes)

## The Problem You're Seeing

✅ **Payment Successful** - Stripe charged the card successfully  
❌ **Order Not Saved** - The webhook isn't configured, so the order never reaches your database  
❌ **No Email Sent** - Customer doesn't get confirmation email

## Quick Solution (Choose One)

### Option 1: Test Locally with Stripe CLI (Recommended for Testing)

#### Step 1: Download Stripe CLI

- Windows: https://github.com/stripe/stripe-cli/releases/latest
- Download `stripe_X.X.X_windows_x86_64.zip`
- Extract to a folder (e.g., `C:\stripe`)

#### Step 2: Open PowerShell and Run

```powershell
# Navigate to where you extracted Stripe CLI
cd C:\stripe

# Login to Stripe
.\stripe.exe login

# Forward webhooks to your local server
.\stripe.exe listen --forward-to http://localhost:4242/api/payments/webhook
```

#### Step 3: Copy the Webhook Secret

You'll see output like:

```
> Ready! Your webhook signing secret is whsec_xxxxxxxxxxxxx
```

Copy that secret!

#### Step 4: Add to .env File

Open `d:\Nerozy\server\.env` and add:

```
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

#### Step 5: Restart Your Server

```powershell
# Stop current server (Ctrl+C)
# Start again
cd d:\Nerozy\server
npm run dev
```

#### Step 6: Test Again

- Go to your website
- Add items to cart
- Complete checkout with test card: `4242 4242 4242 4242`
- **Now the order will save!** 🎉

---

### Option 2: Manual Order Creation Fallback (Quick Workaround)

If you can't install Stripe CLI right now, we can make the frontend create the order manually after payment succeeds.

**This is a temporary workaround** - you should still set up webhooks for production!

Let me know if you want me to implement this fallback option.

---

## Verification Steps

After setting up the webhook:

1. **Check Server Logs** - You should see:

   ```
   🔔 Stripe webhook received!
   ✅ Order created from Stripe payment: ORD-XXXXXX
   📧 Order confirmation email sent to: customer@email.com
   ```

2. **Check Database**

   ```powershell
   Invoke-WebRequest -Uri "http://localhost:4242/api/orders/all" -Method GET | ConvertFrom-Json
   ```

3. **Check Admin Dashboard**
   - Go to Admin Orders page
   - You should see the new order
   - Email should show as "✅ Sent"

---

## Why This Happens

When a customer pays through Stripe:

1. ✅ Stripe processes payment (this works)
2. ❌ Stripe tries to send webhook to your server (fails - no webhook configured)
3. ❌ Order never created in database
4. ❌ Customer never gets email
5. ⚠️ Frontend shows warning after polling for 30 seconds

**Solution**: Configure webhook so step 2 works!

---

## Production Setup

For production deployment, you'll need to:

1. Go to https://dashboard.stripe.com/webhooks
2. Add endpoint: `https://yourdomain.com/api/payments/webhook`
3. Select event: `checkout.session.completed`
4. Copy webhook secret to production environment

---

## Need Help?

If you have issues:

- Make sure server is running on port 4242
- Make sure Stripe CLI is forwarding to the correct URL
- Check server terminal for webhook logs
- Verify `.env` file has the webhook secret

---

**Estimated Time**: 5 minutes for local setup
