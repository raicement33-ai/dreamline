import { PageHeader } from '@/components/site/blocks'

export default function TermsPage() {
  return (
    <>
      <PageHeader
        title="Terms & Conditions"
        description="Please read these terms and conditions carefully before booking with Dreamline Express."
      />

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <div className="prose prose-sm max-w-none">
            <h2 className="font-heading text-xl font-bold">1. Booking and Payment</h2>
            <p className="text-muted-foreground">
              All bookings are subject to availability and confirmation. Payment must be completed within 30 minutes of booking to secure your seats. Unpaid bookings will be automatically cancelled.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">2. Fares and Pricing</h2>
            <p className="text-muted-foreground">
              Fares displayed on the website are indicative and subject to confirmation. Final fares will be confirmed at the time of booking. We reserve the right to adjust fares without prior notice.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">3. Cancellation and Refunds</h2>
            <p className="text-muted-foreground">
              Cancellations must be made in accordance with our cancellation policy. Refunds, where applicable, will be processed to the original payment method. Please contact our customer care for cancellation requests.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">4. Passenger Responsibilities</h2>
            <p className="text-muted-foreground">
              Passengers must arrive at the boarding point at least 30 minutes before departure. Dreamline Express is not responsible for missed departures due to late arrival. Passengers must carry valid identification.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">5. Luggage and Parcels</h2>
            <p className="text-muted-foreground">
              Each passenger is allowed reasonable personal luggage. Excess baggage may incur additional charges. Dreamline Express is not responsible for lost or damaged luggage. Prohibited items are not allowed on board.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">6. Schedule Changes</h2>
            <p className="text-muted-foreground">
              While we strive to maintain published schedules, we reserve the right to modify routes, departure times, or cancel services due to operational requirements, weather conditions, or other circumstances beyond our control.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">7. Code of Conduct</h2>
            <p className="text-muted-foreground">
              Passengers must behave respectfully towards staff and fellow passengers. Disruptive behavior, harassment, or violation of safety rules may result in refusal of service or removal from the vehicle.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">8. Liability</h2>
            <p className="text-muted-foreground">
              Dreamline Express is not liable for delays, cancellations, or disruptions caused by factors beyond our control including but not limited to weather, road conditions, traffic, or security situations.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">9. Data Privacy</h2>
            <p className="text-muted-foreground">
              We collect and process passenger data in accordance with our Privacy Policy. By booking with us, you consent to the collection and use of your personal information for service delivery and communication purposes.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">10. Amendments</h2>
            <p className="text-muted-foreground">
              Dreamline Express reserves the right to amend these terms and conditions at any time. Continued use of our services constitutes acceptance of any changes.
            </p>

            <h2 className="mt-6 font-heading text-xl font-bold">Contact Information</h2>
            <p className="text-muted-foreground">
              For questions about these terms and conditions, please contact our customer care team at info@dreamline.co.ke or +254 700 000 000.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
