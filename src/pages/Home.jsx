import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Shield, FileText } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3">
            <img
              src="/lsesu-ea-logo.png"
              alt="LSESU EA"
              className="h-12 w-auto"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
            <div>
              <p className="text-xs tracking-widest text-[#64748B] uppercase">LSESU Effective Altruism</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-[#0EA5A4]/10 text-[#0EA5A4] px-4 py-2 rounded-full text-sm mb-6">
            <Shield className="w-4 h-4" />
            Certificate Verification System
          </div>
          <h1 className="font-serif text-4xl md:text-5xl text-[#0F172A] mb-4">
            AI and Governance Fellowship
          </h1>
          <p className="text-xl text-[#64748B] max-w-2xl mx-auto">
            Verify certificates issued by LSESU Effective Altruism for the AI and Governance Fellowship programme.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="max-w-3xl mx-auto mb-12 grid md:grid-cols-2 gap-6">
          {/* Certificate Verification Card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-8 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-[#0EA5A4]/10 rounded-xl flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-[#0EA5A4]" />
            </div>
            <h2 className="font-serif text-xl text-[#0F172A] mb-3">Verify Certificate</h2>
            <p className="text-[#64748B] mb-6">
              Verify the authenticity of fellowship certificates.
            </p>
            <Link to={createPageUrl('Verify')}>
              <Button className="bg-[#0EA5A4] hover:bg-[#0D9695] text-white w-full">
                Verify Certificate
              </Button>
            </Link>
          </div>

          {/* Cohort Projects Card */}
          <div className="bg-white rounded-2xl border border-slate-100 p-8 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-[#0EA5A4]/10 rounded-xl flex items-center justify-center mb-4">
              <FileText className="w-6 h-6 text-[#0EA5A4]" />
            </div>
            <h2 className="font-serif text-xl text-[#0F172A] mb-3">Cohort Projects</h2>
            <p className="text-[#64748B] mb-6">
              Explore projects created by fellowship participants.
            </p>
            <Link to={createPageUrl('CohortProjects')}>
              <Button className="bg-[#0EA5A4] hover:bg-[#0D9695] text-white w-full">
                View Projects
              </Button>
            </Link>
          </div>
        </div>

        {/* About Section */}
        <div className="mt-16 bg-slate-50 rounded-2xl p-8">
          <h3 className="font-serif text-lg text-[#0F172A] mb-4">About the Fellowship</h3>
          <p className="text-[#64748B] text-sm leading-relaxed">
            The AI and Governance Fellowship is a structured, academic, discussion-based programme
            designed to introduce participants to core debates in artificial intelligence policy,
            ethics, and governance. Certificates are issued only to participants who successfully
            complete the fellowship's learning, participation, and final project requirements.
          </p>
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-sm text-[#64748B] border-t border-slate-100 pt-8">
          <p>© LSESU Effective Altruism</p>
          <p className="mt-2">
            For enquiries:{' '}
            <a href="mailto:effectivealtruism@lsesu.org" className="text-[#0EA5A4] hover:underline">
              effectivealtruism@lsesu.org
            </a>
          </p>

          {/* Administrator Access - Minimal */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <Link to={createPageUrl('Admin')}>
              <button className="text-xs text-[#94A3B8] hover:text-[#64748B] transition-colors">
                Administrator Access
              </button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
