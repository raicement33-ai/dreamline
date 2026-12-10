import { PageHeader } from '@/components/site/blocks'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export default function FAQPage() {
  const faqs = [
    {
      q: 'How do I book a ticket?',
      a: 'You can book a ticket online through our website. Select your departure town, destination, travel date, and number of passengers. Choose from available buses, select your seats, enter passenger details, and pay securely with M-Pesa.',
    },
    {
      q: 'What payment methods do you accept?',
      a: 'We accept M-Pesa for secure and convenient payment. After booking, you will receive an M-Pesa STK Push prompt on your phone to complete the payment.',
    },
    {
      q: 'Can I cancel or change my booking?',
      a: 'Bookings can be modified or cancelled depending on the timing and our cancellation policy. Please contact our customer care for assistance with changes or cancellations.',
    },
    {
      q: 'How early should I arrive at the boarding point?',
      a: 'We recommend arriving at least 30 minutes before your scheduled departure time. This allows time for boarding and ensures you don\'t miss your bus.',
    },
    {
      q: 'What amenities are available on the bus?',
      a: 'Our buses feature air conditioning, reclining seats, and depending on the route and bus class, may include Wi-Fi, power outlets, and extra legroom for VIP class.',
    },
    {
      q: 'Is there luggage allowance?',
      a: 'Each passenger is allowed reasonable personal luggage. For specific luggage requirements or excess baggage, please contact our office before travel.',
    },
    {
      q: 'Can I send parcels on your buses?',
      a: 'Yes, we offer parcel delivery services across our route network. Visit any Dreamline Express booking office to send parcels. Contact us for rates and restrictions.',
    },
    {
      q: 'What if my payment fails?',
      a: 'If your M-Pesa payment fails, you can retry the payment from the booking confirmation page. Your seat reservation will be held for 30 minutes. Contact support if you continue to experience issues.',
    },
    {
      q: 'How do I get my ticket?',
      a: 'After successful payment, your e-ticket will be available for download from our website. You can also access it through the Manage Booking page using your booking reference.',
    },
    {
      q: 'Are children allowed to travel?',
      a: 'Yes, children are welcome on our buses. Children above a certain age may require their own seat. Contact our office for specific policies regarding children\'s fares.',
    },
  ]

  return (
    <>
      <PageHeader
        title="Frequently Asked Questions"
        description="Find answers to common questions about booking, payment, and travel with Dreamline Express."
      />

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="rounded-lg border bg-card px-4">
                <AccordionTrigger className="text-left font-semibold hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
          <h2 className="font-heading text-3xl font-bold">Still Have Questions?</h2>
          <p className="mt-4 text-lg text-primary-foreground/90">
            Our customer care team is here to help you.
          </p>
          <a
            href="/contact"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition-colors hover:bg-accent/85"
          >
            Contact Us
          </a>
        </div>
      </section>
    </>
  )
}
