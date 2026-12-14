import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';

interface ContactPageProps {
  preselectedService?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({ preselectedService }) => {
  const { siteConfig, services, submitEnquiry } = useCms();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [serviceType, setServiceType] = useState(
    preselectedService || services[0]?.title || 'Construction Management'
  );
  const [projectBudget, setProjectBudget] = useState('$250K – $1M');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please provide a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMsg('Please include brief details about your project scope (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await submitEnquiry({
        name,
        email,
        phone,
        company,
        serviceType,
        projectBudget,
        message,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setMessage('');
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Unable to submit enquiry right now.';
      setErrorMsg(text);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="py-16 border-b border-slate-200" style={{ backgroundColor: siteConfig.theme.primaryNavy }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold text-amber-300 tracking-wide">
            Contact & Pre-Construction Enquiries
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Request a Project Quote
          </h1>
          <p className="text-base text-slate-200 leading-relaxed max-w-2xl">
            {siteConfig.pagesContent.contactIntro}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="bg-slate-50 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Enquiry Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0F223D] mb-2">
              Project Estimation & Consultation Form
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Submissions are stored directly in our project administration queue for prompt review.
            </p>

            {submitted ? (
              <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
                <div className="flex items-center gap-2.5 text-emerald-800 font-semibold">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Enquiry Submitted Successfully</span>
                </div>
                <p className="text-sm text-emerald-700 leading-relaxed">
                  Thank you for contacting {siteConfig.brandName}. Our pre-construction team has received your project brief and will respond within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 text-xs font-semibold bg-[#0F223D] text-white rounded-lg"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[#0F223D] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jordan Patel"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F223D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-[#0F223D] mb-1.5">
                      Work Email *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jordan@company.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F223D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#0F223D] mb-1.5">
                      Phone Number
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F223D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-company" className="block text-xs font-semibold text-[#0F223D] mb-1.5">
                      Company / Organization
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F223D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-service" className="block text-xs font-semibold text-[#0F223D] mb-1.5">
                      Service Required *
                    </label>
                    <select
                      id="contact-service"
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-[#0F223D]"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                      <option value="General Consultation">General Consultation</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="contact-budget" className="block text-xs font-semibold text-[#0F223D] mb-1.5">
                      Estimated Project Budget
                    </label>
                    <select
                      id="contact-budget"
                      value={projectBudget}
                      onChange={(e) => setProjectBudget(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-[#0F223D]"
                    >
                      <option value="Under $250K">Under $250K</option>
                      <option value="$250K – $1M">$250K – $1M</option>
                      <option value="$1M – $5M">$1M – $5M</option>
                      <option value="$5M – $25M">$5M – $25M</option>
                      <option value="$25M+">$25M+</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-[#0F223D] mb-1.5">
                    Project Scope, Location & Target Timeline *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe site address, approximate square footage, structural type, and target start window..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F223D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold transition-opacity disabled:opacity-60"
                  style={{ backgroundColor: siteConfig.theme.accentGold, color: '#0F223D' }}
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Submitting Enquiry...' : 'Submit Quote Request'}
                </button>
              </form>
            )}
          </div>

          {/* Right: Direct Contact, Office Hours, WhatsApp, Map Placeholder */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <h2 className="text-lg font-bold text-[#0F223D]">Direct Office Contact</h2>

              <div className="space-y-4 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#D99B1E] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Headquarters</p>
                    <p>{siteConfig.contact.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#D99B1E] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Telephone</p>
                    <a
                      href={`tel:${siteConfig.contact.phone}`}
                      className="font-mono-tabular hover:underline text-[#0F223D]"
                    >
                      {siteConfig.contact.phone}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#D99B1E] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Email</p>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="hover:underline text-[#0F223D] break-all"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#D99B1E] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Office Hours</p>
                    <p>{siteConfig.contact.officeHours}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
                <a
                  href={siteConfig.contact.socialLinks.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0F223D] text-white hover:opacity-90 transition-opacity"
                >
                  <MessageCircle className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  Chat on WhatsApp
                </a>
                <a
                  href={siteConfig.contact.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3.5 py-2.5 rounded-lg text-xs font-medium border border-slate-200 text-[#0F223D] hover:bg-slate-50"
                >
                  LinkedIn
                </a>
              </div>
            </div>

            {/* Interactive Map Location Card / Placeholder */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F223D]">Office Location Map</h3>
                <span className="text-xs font-mono-tabular text-slate-500">
                  {siteConfig.contact.mapLatitude}, {siteConfig.contact.mapLongitude}
                </span>
              </div>
              <div className="relative h-60 bg-[#0F223D] flex flex-col items-center justify-center p-6 text-center overflow-hidden">
                {/* Architectural Grid Map Placeholder */}
                <svg
                  className="absolute inset-0 w-full h-full opacity-20"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern id="map-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                      <path
                        d="M 32 0 L 0 0 0 32"
                        fill="none"
                        stroke="#94A3B8"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#map-grid)" />
                </svg>
                <div className="relative z-10 space-y-2 max-w-xs">
                  <div className="w-10 h-10 rounded-full bg-[#D99B1E] text-[#0F223D] flex items-center justify-center mx-auto">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-white">{siteConfig.brandName}</p>
                  <p className="text-xs text-slate-300">{siteConfig.contact.address}</p>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(
                      siteConfig.contact.mapEmbedQuery || siteConfig.contact.address
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-2 px-3.5 py-1.5 rounded bg-white text-[#0F223D] text-xs font-semibold hover:bg-slate-100 transition-colors"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
