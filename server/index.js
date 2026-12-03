import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import cors from 'cors'
import nodemailer from 'nodemailer'
import dotenv from 'dotenv'
import { formatAttribution } from './attribution.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, 'www')))

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
})

const escapeHtml = (value) => String(value).replace(/[&<>'\"]/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  "'": '&#39;',
  '"': '&quot;',
}[character]))

const clean = (value, maxLength = 2000) => String(value ?? '').trim().slice(0, maxLength)
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

app.post('/api/contact', async (req, res) => {
  try {
    const name = clean(req.body?.name, 120)
    const email = clean(req.body?.email, 254)
    const inquiryType = clean(req.body?.inquiryType || 'general', 80).replace(/[^a-zA-Z0-9 _-]/g, '')
    const message = clean(req.body?.message, 5000)

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' })
    }

    if (!validEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' })
    }

    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safeType = escapeHtml(inquiryType)
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br />')
    const source = formatAttribution(req.body?.attribution, req.headers)

    // Notify DineOS team
    await transporter.sendMail({
      from: `"DineOS Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.CONTACT_EMAIL || 'contact@dineos.cloud',
      replyTo: email,
      subject: `New Contact Form Submission - ${inquiryType}`,
      text: `Name: ${name}\nEmail: ${email}\nInquiry Type: ${inquiryType}\n\nMessage:\n${message}${source.text}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Inquiry Type:</strong> ${safeType}</p>
        <hr />
        <p><strong>Message:</strong></p>
        <p>${safeMessage}</p>
        ${source.html}
      `,
    })

    // Confirmation email to the user
    await transporter.sendMail({
      from: `"DineOS" <${process.env.EMAIL_USER}>`,
      to: email,
      replyTo: process.env.CONTACT_EMAIL || 'contact@dineos.cloud',
      subject: 'We received your message — DineOS',
      text: `Hi ${name},\n\nThank you for reaching out to DineOS!\n\nWe've received your message and our team will get back to you within 5 working days.\n\nYour inquiry details:\nType: ${inquiryType}\nMessage: ${message}\n\nIf you need urgent assistance, feel free to reply to this email or reach us at ${process.env.CONTACT_EMAIL || 'contact@dineos.cloud'}.\n\nBest regards,\nThe DineOS Team`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#0F172A">
          <div style="background:linear-gradient(135deg,#FF9800,#F57C00);padding:32px;border-radius:12px 12px 0 0;text-align:center">
            <h1 style="color:#fff;margin:0;font-size:28px">DineOS</h1>
          </div>
          <div style="background:#F8FAFC;padding:32px;border-radius:0 0 12px 12px;border:1px solid #E2E8F0;border-top:none">
            <h2 style="color:#0F172A;margin-top:0">We received your message!</h2>
            <p style="color:#64748B">Hi <strong style="color:#0F172A">${safeName}</strong>,</p>
            <p style="color:#64748B">Thank you for getting in touch with DineOS. Our team has received your message and will get back to you within <strong style="color:#0F172A">5 working days</strong>.</p>
            <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:20px;margin:24px 0">
              <p style="margin:0 0 8px;color:#64748B;font-size:14px"><strong style="color:#0F172A">Inquiry Type:</strong> ${safeType}</p>
              <p style="margin:0;color:#64748B;font-size:14px"><strong style="color:#0F172A">Your Message:</strong><br/>${safeMessage}</p>
            </div>
            <p style="color:#64748B">If you need urgent assistance, reply to this email or reach us at <a href="mailto:${process.env.CONTACT_EMAIL || 'contact@dineos.cloud'}" style="color:#FF9800">${process.env.CONTACT_EMAIL || 'contact@dineos.cloud'}</a>.</p>
            <p style="color:#64748B;margin-bottom:0">Best regards,<br/><strong style="color:#0F172A">The DineOS Team</strong></p>
          </div>
        </div>
      `,
    })

    return res.status(200).json({ success: true, message: 'Email sent successfully' })
  } catch (error) {
    console.error('Email sending error:', error)
    return res.status(500).json({ error: 'Failed to send email' })
  }
})

app.post('/api/book-demo', async (req, res) => {
  try {
    const name = clean(req.body?.name, 120)
    const email = clean(req.body?.email, 254)
    const restaurant = clean(req.body?.restaurant, 160)
    const phone = clean(req.body?.phone, 60)
    const businessType = clean(req.body?.businessType, 80)
    const dateLabel = clean(req.body?.dateLabel, 80)
    const time = clean(req.body?.time, 40)
    const timezone = clean(req.body?.timezone || 'IST (India Standard Time)', 80)
    const details = clean(req.body?.details, 3000)

    if (!name || !email || !restaurant || !businessType || !dateLabel || !time) return res.status(400).json({ error: 'Please complete the required booking fields' })
    if (!validEmail(email)) return res.status(400).json({ error: 'Please provide a valid email address' })

    const source = formatAttribution(req.body?.attribution, req.headers)
    const text = `Name: ${name}\nEmail: ${email}\nRestaurant: ${restaurant}\nPhone: ${phone || 'Not provided'}\nBusiness Type: ${businessType}\nPreferred Slot: ${dateLabel}, ${time} (${timezone})\nAdditional Details: ${details || 'Not provided'}${source.text}`
    const html = `<h2>DineOS demo booking request</h2><p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Restaurant:</strong> ${escapeHtml(restaurant)}</p><p><strong>Phone:</strong> ${escapeHtml(phone || 'Not provided')}</p><p><strong>Business Type:</strong> ${escapeHtml(businessType)}</p><p><strong>Preferred Slot:</strong> ${escapeHtml(dateLabel)}, ${escapeHtml(time)} (${escapeHtml(timezone)})</p><p><strong>Additional Details:</strong><br />${escapeHtml(details || 'Not provided').replace(/\n/g, '<br />')}</p>${source.html}`

    await transporter.sendMail({ from: `"DineOS Demo" <${process.env.EMAIL_USER}>`, to: process.env.CONTACT_EMAIL || 'contact@dineos.cloud', replyTo: email, subject: `New DineOS demo request - ${dateLabel} ${time}`, text, html })
    await transporter.sendMail({ from: `"DineOS" <${process.env.EMAIL_USER}>`, to: email, replyTo: process.env.CONTACT_EMAIL || 'contact@dineos.cloud', subject: 'Your DineOS demo request was received', text: `Hi ${name},\n\nWe received your DineOS demo request for ${dateLabel} at ${time} (${timezone}). Our team will try to reach you within 5 working days to confirm the walkthrough.\n\nDineOS Team`, html: `<p>Hi ${escapeHtml(name)},</p><p>We received your DineOS demo request for <strong>${escapeHtml(dateLabel)} at ${escapeHtml(time)} (${escapeHtml(timezone)})</strong>.</p><p>Our team will try to reach you within 5 working days to confirm the walkthrough.</p><p>DineOS Team</p>` })

    return res.status(200).json({ success: true, message: `Your request for ${dateLabel} at ${time} was received. A confirmation email is on its way.` })
  } catch (error) {
    console.error('Demo booking email error:', error)
    return res.status(500).json({ error: 'Booking service unavailable. Please email contact@dineos.cloud.' })
  }
})

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'www', 'index.html'))
})

app.listen(PORT, () => {
  console.log(`DineOS backend server running on port ${PORT}`)
})
