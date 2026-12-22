import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useTrip } from '../context/TripContext';

const FAQS = [
  {
    q: 'Are the trip estimates guaranteed final booking prices?',
    a: 'No. Prices displayed in Explore India are indicative sample estimates in INR calculated from road-distance datasets, per-km vehicle rates, sample hotel categories, and selected meal plans. Final seasonal tariffs depend on availability and dates.',
  },
  {
    q: 'How are distances calculated for custom pickup towns?',
    a: 'Known city-to-destination corridors use our curated highway distance table. For custom pickup cities or unlisted pairs, distances are approximated from geographic coordinates multiplied by a configurable road-distance factor (default 1.28x).',
  },
  {
    q: 'Can I save multiple trips and compare costs?',
    a: 'Yes. Click "Save Trip" in the Custom Trip Planner to store itineraries in LocalStorage, then visit My Trips to edit, duplicate, or download PDF summaries.',
  },
  {
    q: 'Does Explore India process online payments?',
    a: 'No. This is a frontend-only travel planning and enquiry showcase. Submitting an enquiry stores a reference record locally in your browser without collecting payments.',
  },
];

export const Contact: React.FC = () => {
  const { addContactSubmission, contacts } = useTrip();
  const { hash } = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Custom Itinerary Question');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (hash === '#offices') {
      const target = document.getElementById('offices');
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [hash]);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = 'Please enter a valid email address.';
    if (!/^[6-9]\d{9}$/.test(phone.trim().replace(/\s+/g, '')))
      next.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (message.trim().length < 10)
      next.message = 'Please enter a message of at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    addContactSubmission({
      id: `contact-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  const whatsAppHref = `https://wa.me/919876543210?text=${encodeURIComponent(
    'Hello Explore India, I would like assistance planning a custom North/South India trip.'
  )}`;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div>
        <p className="font-script text-xl font-bold text-[#168C45] mb-0.5">
          Travel Assistance &amp; Enquiries
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#004F50]">
          Contact Explore India
        </h1>
        <p className="mt-1.5 text-sm text-[#4B6E6F] max-w-2xl">
          Have questions about temple darshan timings, road routes, or multi-family vehicles? Send a message below (stored locally as a frontend demonstration).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#D4EAEA] rounded-2xl p-6 sm:p-7 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.07)]"
        >
          <h2 className="font-display text-xl font-bold text-[#005B5B]">
            Send a Message
          </h2>

          {submitted && (
            <div className="p-4 rounded-xl bg-[#EAF9FC] border border-[#36B6D5] text-sm text-[#004F50] flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#168C45]" />
              <span>
                Message saved locally! Since this application runs without a backend server, your submission is stored in LocalStorage for demonstration ({contacts.length} total saved).
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
                Your Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
              />
              {errors.name && <p className="text-xs text-[#d64545] mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] tabular-nums focus:outline-none focus:border-[#005B5B]"
              />
              {errors.phone && <p className="text-xs text-[#d64545] mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
              />
              {errors.email && <p className="text-xs text-[#d64545] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
                Topic
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
              >
                <option value="Custom Itinerary Question">Custom Itinerary Question</option>
                <option value="Pilgrimage & Temple Tour">Pilgrimage &amp; Temple Tour</option>
                <option value="Group & Tempo Traveller Quote">Group &amp; Tempo Traveller Quote</option>
                <option value="General Feedback">General Feedback</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
              Message *
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us your preferred dates, pickup city, and destinations..."
              className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
            />
            {errors.message && (
              <p className="text-xs text-[#d64545] mt-1">{errors.message}</p>
            )}
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-sm font-bold transition-colors shadow-[0_6px_16px_rgba(246,196,69,0.28)]"
          >
            Submit Contact Message →
          </button>
        </form>

        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#D4EAEA] rounded-2xl p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
            <h2 className="font-display text-xl font-bold text-[#004F50]">
              Direct Contact Channels (Sample)
            </h2>
            <ul className="space-y-3 text-sm text-[#184243]">
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#005B5B] shrink-0 mt-1" />
                <div>
                  <a
                    href="tel:+919876543210"
                    className="block font-semibold text-[#004F50] hover:text-[#168C45] hover:underline tabular-nums transition-colors"
                  >
                    +91 98765 43210
                  </a>
                  <span className="text-xs text-[#4B6E6F]">Mon–Sat, 9:00 AM – 7:00 PM IST</span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#005B5B] shrink-0 mt-1" />
                <div>
                  <a
                    href="mailto:hello@exploreindia-tours.example"
                    className="block font-semibold text-[#004F50] hover:text-[#168C45] hover:underline transition-colors"
                  >
                    hello@exploreindia-tours.example
                  </a>
                  <span className="text-xs text-[#4B6E6F]">Sample travel desk email</span>
                </div>
              </li>
              <li id="offices" className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#005B5B] shrink-0 mt-1" />
                <div>
                  <span className="block font-semibold text-[#004F50]">
                    Office Address Placeholder
                  </span>
                  <span className="block text-xs text-[#4B6E6F] leading-relaxed">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        '42 Connaught Circus, New Delhi 110001'
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#004F50] hover:underline transition-colors"
                    >
                      42 Connaught Circus, New Delhi 110001
                    </a>{' '}
                    &amp;{' '}
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        '18 Jubilee Hills Road No. 36, Hyderabad 500033'
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#004F50] hover:underline transition-colors"
                    >
                      18 Jubilee Hills Road No. 36, Hyderabad 500033
                    </a>
                  </span>
                </div>
              </li>
            </ul>

            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-full bg-[#005B5B] hover:bg-[#004F50] text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#F6C445]" />
              <span>Enquire via WhatsApp</span>
            </a>
          </div>

          <div className="bg-[#EAF9FC] border border-[#B9E9F4] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#004F50]">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {FAQS.map((item) => (
                <div key={item.q} className="border-b border-[#D4EAEA] pb-3 last:border-0 last:pb-0">
                  <h3 className="text-sm font-semibold text-[#004F50]">{item.q}</h3>
                  <p className="text-xs text-[#4B6E6F] mt-1 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
