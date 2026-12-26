import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';

const FAQS = [
  {
    q: 'How do you prevent chocolates from melting during shipping?',
    a: 'Every order ships in insulated thermal liners with chilled gel packs during warm weather. Express and overnight options are available at checkout.',
  },
  {
    q: 'Do you offer complimentary gift wrapping and personalized notes?',
    a: 'Yes. Every gift box arrives tied with our signature bronze satin ribbon. Add your complimentary handwritten-style card message during checkout.',
  },
  {
    q: 'How long do Night Candy truffles stay fresh?',
    a: 'Our handcrafted ganache truffles are made without artificial preservatives and are best enjoyed within 21 days stored in a cool, dry place (60–68°F).',
  },
  {
    q: 'Can I place a bulk corporate gifting order?',
    a: 'Absolutely. Reach out via the form below with your estimated quantity, preferred ribbon color, and delivery dates for tailored executive pricing.',
  },
  {
    q: 'What is your return and satisfaction policy?',
    a: 'If your order arrives damaged or below our standards, contact us within 30 days and we will arrange a prompt replacement or refund.',
  },
];

export const ContactPage: React.FC = () => {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not send message.', 'error');
      } else {
        setSent(true);
        setName('');
        setEmail('');
        setMessage('');
        showToast('Message received by our concierge.');
      }
    } catch {
      showToast('Failed to send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFFCF8]">
      <section className="bg-[#F8F3EC] border-b border-[#E9DFD3] py-12 lg:py-16 px-5 lg:px-10">
        <div className="max-w-[1440px] mx-auto">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#9A6F40] font-semibold">
            Concierge &amp; Care
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#24140F] mt-2">
            Contact Us
          </h1>
          <p className="text-sm text-[#593522] mt-2 max-w-xl">
            Questions about an order, custom gifting, or ingredients? Our chocolate concierge team
            responds within one business day.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 lg:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Form */}
        <div className="lg:col-span-7">
          {sent ? (
            <div className="p-8 bg-[#F8F3EC] border border-[#C69A63] space-y-3">
              <h2 className="font-serif text-2xl text-[#24140F]">Thank You for Reaching Out</h2>
              <p className="text-sm text-[#593522]">
                Your inquiry has been saved. Our team will respond shortly at the email you
                provided.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-2 px-6 py-2.5 bg-[#24140F] text-[#FFFCF8] text-xs tracking-[0.14em] uppercase"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 bg-[#FFFCF8] border border-[#E9DFD3] p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-[#24140F]">Send a Message</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1.5">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-3 bg-[#FFFCF8] border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1.5">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-3 bg-[#FFFCF8] border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1.5">
                  Subject
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-3 bg-[#FFFCF8] border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                >
                  <option>General Inquiry</option>
                  <option>Order Support</option>
                  <option>Corporate Gifting Quote</option>
                  <option>Dietary &amp; Allergen Info</option>
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#593522] mb-1.5">
                  Message
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help make your occasion special?"
                  className="w-full px-3.5 py-3 bg-[#FFFCF8] border border-[#E9DFD3] text-sm focus:outline-none focus:border-[#C69A63]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-[#24140F] hover:bg-[#321B14] disabled:opacity-60 text-[#FFFCF8] text-xs tracking-[0.14em] uppercase font-medium"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>

        {/* Contact Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#24140F] text-[#FFFCF8] p-7 space-y-5">
            <h2 className="font-serif text-2xl">Boutique Details</h2>
            <div className="flex items-start gap-3 text-sm text-[#E9DFD3]">
              <Mail className="w-4 h-4 text-[#C69A63] mt-1 shrink-0" />
              <div>
                <div className="font-semibold text-[#FFFCF8]">Email</div>
                <div>concierge@nightcandy-example.com</div>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-[#E9DFD3]">
              <Phone className="w-4 h-4 text-[#C69A63] mt-1 shrink-0" />
              <div>
                <div className="font-semibold text-[#FFFCF8]">Phone</div>
                <div>+1 (800) 555-0194 (Mon–Fri, 9am–6pm)</div>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm text-[#E9DFD3]">
              <MapPin className="w-4 h-4 text-[#C69A63] mt-1 shrink-0" />
              <div>
                <div className="font-semibold text-[#FFFCF8]">Flagship Atelier</div>
                <div>428 Maison Boulevard, Suite 200, New York, NY 10012</div>
              </div>
            </div>
          </div>

          <div id="shipping" className="p-6 bg-[#F8F3EC] border border-[#E9DFD3] space-y-2 text-sm text-[#593522]">
            <h3 className="font-serif text-xl text-[#24140F]">Shipping &amp; Returns</h3>
            <p id="returns">
              Complimentary standard shipping on orders over $49. Chilled overnight shipping is
              available for warm destinations. Unopened or transit-damaged orders are eligible for
              our 30-day hassle-free return guarantee.
            </p>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faq" className="max-w-4xl mx-auto px-5 lg:px-10 py-12 pb-20">
        <h2 className="font-serif text-3xl text-[#24140F] text-center mb-8">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-[#E9DFD3] border-y border-[#E9DFD3]">
          {FAQS.map((item, i) => (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full py-5 flex items-center justify-between text-left gap-4 text-sm sm:text-base font-medium text-[#24140F]"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#9A6F40] shrink-0 transition-transform ${
                    openFaq === i ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === i && (
                <p className="pb-5 text-sm leading-relaxed text-[#593522]">{item.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
