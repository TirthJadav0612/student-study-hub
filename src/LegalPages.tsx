import React from 'react';
import { ArrowLeft, Mail, Phone, ShieldCheck } from 'lucide-react';

const contactEmail = 'tirthjadav29@gmail.com';
const contactPhone = '+91 99740 03824';
const address = 'Navrangpura, Ahmedabad, Gujarat, India';
const updated = '25 December 2026';

type Page = 'privacy' | 'terms' | 'refunds' | 'contact';
const titles: Record<Page,string> = { privacy:'Privacy Policy', terms:'Terms & Conditions', refunds:'Refund & Cancellation Policy', contact:'Contact TAYU' };

export default function LegalPages({page}:{page:Page}) {
 const link=(target:Page,label:string)=><a href={'/'+target}>{label}</a>;
 return <main className="legal-shell">
  <header className="legal-header"><a href="/" className="legal-brand">TAYU</a><span>LEARN · PLAN · ACHIEVE</span></header>
  <article className="legal-document">
   <a className="legal-back" href="/"><ArrowLeft size={15}/> Back to TAYU</a>
   <div className="legal-eyebrow"><ShieldCheck size={14}/> TAYU · LEGAL & TRUST</div>
   <h1>{titles[page]}</h1><p className="legal-updated">Last updated: {updated}</p>
   {page==='privacy'&&<>
    <p>This notice explains how TAYU handles information when you use the TAYU website and Android application. TAYU is an individually operated student productivity and learning service. The public brand is TAYU; the operator's full legal name is to be confirmed before commercial launch.</p>
    <h2>1. Information we handle</h2><ul><li><b>Account information:</b> email address and authentication identifiers supplied through email/password or Google sign-in.</li><li><b>Workspace information:</b> subjects, chapters, study plans, revision records, attendance entries, expense entries and workout records that you choose to save.</li><li><b>Content you submit:</b> text extracted from PDFs for AI-generated study notes, question-generation material, and messages you send to support.</li><li><b>Technical information:</b> information needed to operate, secure and troubleshoot the service, which may be processed by our hosting and infrastructure providers.</li></ul>
    <h2>2. Why we use information</h2><p>We use information to create and secure your account, save and display your workspace, provide study and AI features you request, respond to support requests, prevent abuse, maintain service reliability and meet applicable legal obligations. We aim to collect only information needed for these purposes.</p>
    <h2>3. Service providers and external services</h2><p>TAYU uses Supabase for authentication and application data, Vercel for hosting and server-side application functions, and Google Gemini for AI features. When you request AI notes or practice questions, the relevant text you submit is sent to Gemini for processing. Google sign-in is handled by Google. Spotify and YouTube playlist embeds, when used, connect directly to those services and are governed by their own privacy terms. Google Fonts may be loaded from Google's servers. Providers may process technical data under their own terms and privacy notices.</p>
    <p>Do not upload confidential, highly sensitive, copyrighted or third-party material unless you have the right and a lawful basis to do so. AI-generated output may be inaccurate and should be checked.</p>
    <h2>4. Cookies, local storage and embedded content</h2><p>TAYU uses browser storage and authentication mechanisms that are necessary to keep you signed in and operate the service. We have not intentionally added advertising or analytics tracking cookies to this release. Third-party embedded players, external fonts and authentication flows may use their own technologies when you interact with them. You can block third-party content through your browser settings, although some features may not work. If optional tracking or advertising technologies are introduced, this notice and the consent controls will be updated before they are activated.</p>
    <h2>5. Sharing and international processing</h2><p>We do not sell your personal information. Information is shared with the service providers described above only as needed to provide, secure and maintain TAYU, or where required by law. Providers may process information in locations outside your state or country; check their current terms for details. We do not promise that all information is stored only in India.</p>
    <h2>6. Retention and account requests</h2><p>We retain account and workspace information while it is needed to operate your account and provide the service. To request access, correction or deletion, or to close your account, email us from your registered email address. Some information may remain in security logs or backups for a limited period or where retention is legally required. The exact deletion schedule and self-service account deletion process are still being finalised.</p>
    <h2>7. Security</h2><p>We use access controls and technical safeguards intended to protect information. No internet service can guarantee absolute security. Please use a strong, unique password and do not share sign-in links or credentials.</p>
    <h2>8. Children's privacy</h2><p>TAYU is a general student productivity service and is not designed to knowingly collect children's personal data without any consent or authorisation required by applicable law. If you believe a child has provided personal information inappropriately, contact us so we can review the request.</p>
    <h2>9. Changes and contact</h2><p>We may update this notice as TAYU changes. The latest version will be published on this page with its updated date. For privacy questions or requests, contact <a href={'mailto:'+contactEmail}>{contactEmail}</a>.</p>
   </>}
   {page==='terms'&&<>
    <p>These terms apply when you access or use TAYU's website or Android application. By creating an account or using TAYU, you agree to these terms. If you do not agree, do not use the service.</p>
    <h2>1. The service</h2><p>TAYU provides study planning, subject organisation, revision tools, personal tracking and AI-assisted learning features. Features may change, be unavailable or remain experimental. We do not guarantee uninterrupted access, academic results, exam success or the accuracy of AI-generated material.</p>
    <h2>2. Accounts and acceptable use</h2><p>You are responsible for keeping your login credentials secure and for activity under your account. Provide accurate account information. Do not misuse, disrupt, reverse engineer, scrape, attack or attempt unauthorised access to TAYU or other users' data. Do not upload unlawful, harmful, infringing or unauthorised content.</p>
    <h2>3. Your content and AI features</h2><p>You retain rights you have in content you submit. You give TAYU and its service providers permission to process that content only as needed to provide the feature you request. You must have permission to upload or process the content. AI output can contain errors, omissions or fabricated details; verify it before relying on it for academic, financial or other important decisions.</p>
    <h2>4. Free and premium features</h2><p>TAYU currently uses a freemium model. Some features may be free and certain additional features may be offered for payment in future. Any price, billing frequency, renewal, trial, feature limits and cancellation conditions will be shown clearly before you place an order. No paid purchase should be made unless a checkout and the applicable refund terms are displayed.</p>
    <h2>5. Third-party services</h2><p>TAYU may connect to Supabase, Vercel, Google, Gemini, Spotify and YouTube. Their services are subject to their own terms and policies. TAYU is not responsible for the availability or content of third-party services.</p>
    <h2>6. Intellectual property</h2><p>TAYU's own branding, interface and original materials are protected by applicable intellectual-property laws. You may not copy or commercially exploit TAYU's branding or software without permission. Third-party marks, media, embeds and user-submitted materials remain subject to their respective rights.</p>
    <h2>7. Availability, suspension and liability</h2><p>We may modify, suspend or discontinue features for maintenance, security, legal or operational reasons. We may restrict accounts involved in misuse or security threats. To the extent permitted by law, TAYU is provided on an as-available basis and we exclude warranties that cannot lawfully be excluded. Nothing in these terms limits consumer rights or liability that cannot be limited under applicable law.</p>
    <h2>8. Governing law and updates</h2><p>These terms are governed by the laws of India, subject to mandatory consumer protections and the jurisdiction of competent courts. We may update these terms by publishing a revised version here. Contact <a href={'mailto:'+contactEmail}>{contactEmail}</a> with questions.</p>
   </>}
   {page==='refunds'&&<>
    <div className="legal-notice"><b>Important:</b> TAYU's refund and cancellation rules for paid premium purchases have not yet been finalised. Paid checkout must not be enabled until this policy is completed and displayed to customers.</div>
    <h2>1. Current availability</h2><p>TAYU currently provides free features and is developing a freemium model. This page does not promise that a paid plan is available. If paid plans are introduced, the price, billing period, cancellation process and refund conditions will be displayed before payment.</p>
    <h2>2. Before making a payment</h2><p>Please review the plan description, included features, total price, applicable taxes, renewal terms and cancellation instructions shown at checkout. Do not proceed if those details or the final refund terms are not visible.</p>
    <h2>3. Refund requests and support</h2><p>Once paid plans are launched, this page will explain how to request a refund, the conditions and time limits, and the expected processing period in accordance with applicable law and payment-provider requirements. Until then, no blanket “no refunds” rule is being stated.</p>
    <h2>4. Contact</h2><p>For questions about a payment or an unauthorised charge, email <a href={'mailto:'+contactEmail}>{contactEmail}</a> with the transaction reference and registered email. Do not send card numbers, passwords or one-time passcodes.</p>
   </>}
   {page==='contact'&&<>
    <p>For account, technical, privacy, billing or general questions, use the verified contact details below.</p>
    <div className="legal-contact-card"><b>TAYU · Individually operated</b><span>Operating location: {address}</span><a href={'mailto:'+contactEmail}><Mail size={16}/>{contactEmail}</a><a href="tel:+919974003824"><Phone size={16}/>{contactPhone}</a></div>
    <h2>Grievance handling</h2><p>Grievance officer: <b>To be designated and confirmed.</b> The name, designation and dedicated contact details will be published here if required for TAYU's activities under applicable law. Until this is completed, send complaints to the support email above and mark the subject “Grievance”.</p>
    <p>We aim to acknowledge complaints promptly and handle them fairly. Any legally prescribed response or resolution timeline will apply where relevant. The operator's full legal name and complete postal address are still to be confirmed before commercial launch.</p>
    <h2>Useful pages</h2><div className="legal-links">{link('privacy','Privacy Policy')}{link('terms','Terms & Conditions')}{link('refunds','Refund & Cancellation Policy')}</div>
   </>}
   <nav className="legal-footer">{link('privacy','Privacy')}{link('terms','Terms')}{link('refunds','Refunds')}{link('contact','Contact')}</nav>
  </article>
  <footer className="legal-bottom">© {new Date().getFullYear()} TAYU · Small steps. Real progress.</footer>
 </main>;
}
