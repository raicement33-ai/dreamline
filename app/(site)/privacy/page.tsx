import { PageHeader } from '@/components/site/blocks'

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        title="Privacy Policy"
        description="How Dreamline Express collects, uses, and protects your personal information."
      />

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <div className="prose prose-sm max-w-none">
            <h2 className="font-heading text-xl font-bold">1. Information We Collect</h2>
            <p className="text-muted-foreground">
              We collect personal information you provide when booking, including your name, phone number, email address, and travel details. We also collect payment information processed through M-Pesa.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">2. How We Use Your Information</h2>
            <p className="text-muted-foreground">
              Your information is used to process bookings, send confirmations and tickets, communicate about your journey, and improve our services. We may use your contact details for marketing communications with your consent.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">3. Data Security</h2>
            <p className="text-muted-foreground">
              We implement appropriate security measures to protect your personal information. Payment transactions are processed securely through M-Pesa. Access to your data is restricted to authorized personnel only.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">4. Data Sharing</h2>
            <p className="text-muted-foreground">
              We do not sell your personal information to third parties. We may share your data with service providers who assist in delivering our services, such as payment processors and email service providers, under strict confidentiality agreements.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">5. Your Rights</h2>
            <p className="text-muted-foreground">
              You have the right to access, correct, or delete your personal information. You may opt out of marketing communications at any time. To exercise these rights, contact our customer care team.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">6. Cookies and Tracking</h2>
            <p className="text-muted-foreground">
              Our website uses cookies to improve your browsing experience and analyze site traffic. You can adjust your browser settings to refuse cookies, though this may affect site functionality.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">7. Data Retention</h2>
            <p className="text-muted-foreground">
              We retain your personal information for as long as necessary to provide our services and comply with legal obligations. Booking records are retained for business and legal purposes.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">8. Third-Party Services</h2>
            <p className="text-muted-foreground">
              Our website may contain links to third-party websites. We are not responsible for the privacy practices of these external sites. We encourage you to review their privacy policies.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">9. Children's Privacy</h2>
            <p className="text-muted-foreground">
              Our services are not directed to children under 18. We do not knowingly collect personal information from minors. If we become aware of such collection, we will take steps to delete it.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">10. Policy Updates</h2>
            <p className="text-muted-foreground">
              We may update this privacy policy from time to time. Changes will be posted on this page with a revised effective date. Your continued use of our services after such changes constitutes acceptance of the updated policy.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">Contact Information</h2>
            <p className="text-muted-foreground">
              For questions about this privacy policy or your personal information, please contact us at info@dreamline.co.ke or +254 700 000 000.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
