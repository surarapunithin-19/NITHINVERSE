import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  ExternalLink,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { BRAND_INFO, CONTACT_INFO } from '../../data/nithinData';

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [prepared, setPrepared] = useState(false);
  const [copied, setCopied] = useState(false);
  const mailtoAnchorRef = useRef<HTMLAnchorElement | null>(null);

  const mailtoHref = useMemo(() => {
    const subject = name.trim()
      ? `Portfolio Inquiry from ${name.trim()}`
      : 'Portfolio Inquiry — NITHINVERSE';
    const body = `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`;
    return `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [name, email, message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please complete your name, email, and message before sending.');
      setPrepared(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      setPrepared(false);
      return;
    }
    setErrorMsg(null);
    setPrepared(true);

    // Open user's email client with pre-filled message via anchor element
    window.setTimeout(() => {
      mailtoAnchorRef.current?.click();
    }, 0);
  };

  const handleCopySummary = async () => {
    const text = `To: ${CONTACT_INFO.email}\nFrom: ${name} (${email})\n\n${message}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard not permitted
    }
  };

  const contactLinks = [
    {
      label: 'Email',
      value: CONTACT_INFO.email,
      href: `mailto:${CONTACT_INFO.email}`,
      icon: Mail,
    },
    {
      label: 'LinkedIn',
      value: 'nithin-surarapu-a0300a372',
      href: CONTACT_INFO.linkedin,
      icon: Linkedin,
    },
    {
      label: 'GitHub',
      value: 'surarapunithin-19',
      href: CONTACT_INFO.github,
      icon: Github,
    },
    {
      label: 'Instagram',
      value: '@nithiinn.19',
      href: CONTACT_INFO.instagram,
      icon: Instagram,
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      aria-labelledby="contact-heading"
      className="mx-auto max-w-5xl px-3 sm:px-8 pt-20 sm:pt-24 pb-20 sm:pb-32"
    >
      <div className="cosmic-panel rounded-2xl p-5 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6 min-w-0">
          <div>
            <p className="text-xs font-mono-tabular tracking-[0.2em] uppercase text-sky-300/90">
              Singularity · Signal Link
            </p>
            <h1
              id="contact-heading"
              className="mt-2 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100"
            >
              Connect with {BRAND_INFO.ownerName}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Open to software engineering internships, hackathon collaborations, AI product experiments, and engineering conversations.
            </p>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-sky-300/10">
            <div className="text-xs font-medium text-slate-400">
              Direct Channels
            </div>
            {contactLinks.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-slate-800 bg-[#050a18] hover:border-sky-400/45 hover:bg-[#070f24] p-3.5 flex items-center justify-between gap-3 text-xs transition-colors group"
                >
                  <span className="inline-flex items-center gap-2.5 text-slate-200 min-w-0">
                    <Icon className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                    <span className="font-medium shrink-0">{item.label}</span>
                    <span className="font-mono-tabular text-slate-400 truncate">
                      {item.value}
                    </span>
                  </span>
                  <ExternalLink
                    className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-300 shrink-0 transition-colors"
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4 min-w-0">
          <a
            ref={mailtoAnchorRef}
            href={mailtoHref}
            target="_blank"
            rel="noopener noreferrer"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          >
            Compose Email
          </a>

          <div>
            <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300 mb-1.5">
              Your Name
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full rounded-xl bg-[#050a18] border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="contact-email" className="block text-xs font-medium text-slate-300 mb-1.5">
              Email Address
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl bg-[#050a18] border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300 mb-1.5">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share an internship opportunity, project idea, or collaboration note..."
              className="w-full rounded-xl bg-[#050a18] border border-slate-800 p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg bg-rose-500/15 border border-rose-400/30 px-3.5 py-2.5 text-xs text-rose-200"
            >
              {errorMsg}
            </div>
          )}

          {prepared && (
            <div className="rounded-xl bg-sky-500/15 border border-sky-400/30 p-4 space-y-3 text-xs">
              <div className="font-medium text-sky-200">
                Opening an email to {CONTACT_INFO.email} with your message filled in.
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={mailtoHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-300 text-slate-950 font-medium hover:bg-sky-200 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open Email Draft</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-400/20 text-sky-100 hover:bg-sky-400/30 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied to Clipboard</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Message Text</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="pt-1">
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-950 bg-sky-300 hover:bg-sky-200 rounded-xl transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Send via Email</span>
            </button>
          </div>
        </form>
      </div>
    </motion.section>
  );
};
