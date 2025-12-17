# Stripe Webhook Setup Guide

## Problem: Orders Not Saving After Stripe Payment

When customers complete payment through Stripe, the order is not being saved to the database because the Stripe webhook is not configured.

## Solution Steps

### 1. Test Locally with Stripe CLI

For local development, you need to use the Stripe CLI to forward webhooks to your local server.

#### Install Stripe CLI

Download from: https://stripe.com/docs/stripe-cli

#### Login to Stripe

```bash
stripe login
```

#### Forward Webhooks to Local Server

```bash
stripe listen --forward-to http://localhost:4242/api/payments/webhook
```

This will output a webhook signing secret like:

```
whsec_xxxxxxxxxxxxxxxxxxxxx
```

#### Add Webhook Secret to .env

Add this line to `server/.env`:

```
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxx
```

#### Test a Payment

In another terminal, trigger a test payment:

```bash
stripe trigger checkout.session.completed
```

Or make an actual test payment through your frontend using test card:

- Card Number: `4242 4242 4242 4242`
- Expiry: Any future date
- CVC: Any 3 digits
- ZIP: Any 5 digits

### 2. Production Setup

For production deployment:

#### Create Webhook Endpoint in Stripe Dashboard

1. Go to https://dashboard.stripe.com/webhooks
2. Click "Add endpoint"
3. Enter your webhook URL: `https://yourdomain.com/api/payments/webhook`
4. Select event: `checkout.session.completed`
5. Click "Add endpoint"

#### Get Webhook Signing Secret

1. Click on your newly created webhook
2. Copy the "Signing secret" (starts with `whsec_`)
3. Add to your production environment variables:

```
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxx
```

### 3. Required Data for Order Creation

The checkout session MUST include this data in metadata:

```javascript
{
  metadata: {
    shippingAddress: JSON.stringify({
      fullName: "Customer Name",
      email: "customer@email.com",
      phone: "1234567890",
      address: "123 Street",
      city: "City",
      postal: "12345",
      country: "PK"
    }),
    userId: "user_id_or_guest"
  }
}
```

### 4. Verify Order Creation

After payment is completed, check:

1. **Server Logs** - Should show:

```
✅ Order created from Stripe payment: ORD-XXXXXX (ID: ...)
📧 Order confirmation email sent to: customer@email.com
```

2. **Database** - Query orders:

```bash
# PowerShell
Invoke-WebRequest -Uri "http://localhost:4242/api/orders/all" -Method GET | ConvertFrom-Json
```

3. **Admin Dashboard** - The order should appear in the Orders Management page

### 5. Email Notifications

Emails will be sent if:

- SMTP is configured in `.env`:
  ```
  SMTP_SERVICE=gmail
  SMTP_EMAIL=your-email@gmail.com
  SMTP_PASS=your-app-password
  ```
- Customer email is provided in shippingAddress
- Email is valid (contains @)

### 6. Troubleshooting

#### Order Not Created

- Check server logs for errors
- Verify webhook secret is correct
- Ensure webhook event is `checkout.session.completed`
- Check metadata contains shippingAddress with required fields

#### Email Not Sent

- Verify SMTP credentials in `.env`
- Check server logs for email errors
- Ensure customer email is valid
- For Gmail, use App Password (not regular password)

#### Order Missing Customer Details

- Ensure shippingAddress in metadata has all required fields:
  - fullName (required)
  - email (required)
  - phone
  - address (required)
  - city (required)
  - postal (required)
  - country (required)

### 7. Testing Checklist

- [ ] Stripe CLI installed and logged in
- [ ] Webhook forwarding running
- [ ] STRIPE_WEBHOOK_SECRET added to .env
- [ ] Server restarted after adding secret
- [ ] Test payment completed successfully
- [ ] Order appears in database
- [ ] Order appears in Admin Dashboard
- [ ] Customer email received (if SMTP configured)
- [ ] Order details visible in View popup
- [ ] Email address shown in order details

## Current Status

✅ Order schema updated with required fields
✅ Webhook handles new schema requirements
✅ Email notifications configured
✅ Admin dashboard shows email status
✅ Fallback values for missing data

❌ Stripe webhook secret not configured (needs setup)
❌ Webhook not tested with real Stripe events

## Next Steps

1. Set up Stripe CLI for local development
2. Configure webhook secret
3. Test order creation with real payment
4. Verify email notifications work
5. Deploy to production with production webhook
