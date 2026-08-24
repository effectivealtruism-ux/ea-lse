import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { Shield, CheckCircle, XCircle, Clock, Download, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function Verify() {
  const urlParams = new URLSearchParams(window.location.search);
  const urlCredentialId = urlParams.get('id');
  const [inputCredentialId, setInputCredentialId] = useState('');
  const [searchCredentialId, setSearchCredentialId] = useState(urlCredentialId || '');

  const credentialId = searchCredentialId;

  const { data: certificates, isLoading } = useQuery({
    queryKey: ['certificate', credentialId],
    queryFn: () => base44.entities.Certificate.filter({ credential_id: credentialId }),
    enabled: !!credentialId,
  });

  const certificate = certificates?.[0];

  const statusConfig = {
    issued: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50', label: 'Valid', border: 'border-emerald-200' },
    pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', label: 'Pending', border: 'border-amber-200' },
    revoked: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'Revoked', border: 'border-red-200' },
  };

  const handleSearch = () => {
    if (inputCredentialId.trim()) {
      setSearchCredentialId(inputCredentialId.trim());
    }
  };

  if (!credentialId) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        {/* Header */}
        <header className="bg-white border-b border-slate-100">
          <div className="max-w-3xl mx-auto px-6 py-6">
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

        <main className="max-w-3xl mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <h1 className="font-serif text-3xl md:text-4xl text-[#0F172A] mb-3">Certificate Verification</h1>
            <p className="text-[#64748B] text-lg">AI and Governance Fellowship</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-8 max-w-xl mx-auto">
            <div className="w-16 h-16 bg-[#0EA5A4]/10 rounded-xl flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-[#0EA5A4]" />
            </div>
            <h2 className="font-serif text-xl text-[#0F172A] mb-4 text-center">Enter Credential ID</h2>
            <p className="text-[#64748B] text-sm mb-6 text-center">
              Enter the credential ID from your certificate to verify its authenticity.
            </p>

            <div className="space-y-4">
              <Input
                placeholder="e.g., AIGF-AUT25-001"
                value={inputCredentialId}
                onChange={(e) => setInputCredentialId(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="text-center font-mono border-slate-200 focus:border-[#0EA5A4] focus:ring-[#0EA5A4]"
              />
              <Button
                onClick={handleSearch}
                className="w-full bg-[#0EA5A4] hover:bg-[#0D9695] text-white py-6"
                disabled={!inputCredentialId.trim()}
              >
                <Search className="w-5 h-5 mr-2" />
                Verify Certificate
              </Button>
            </div>

            <p className="text-sm text-[#64748B] mt-6 text-center">
              For enquiries, please contact{' '}
              <a href="mailto:effectivealtruism@lsesu.org" className="text-[#0EA5A4] hover:underline">
                effectivealtruism@lsesu.org
              </a>
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="animate-pulse text-[#64748B]">Verifying credential...</div>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <XCircle className="w-16 h-16 text-red-300 mx-auto mb-6" />
          <h1 className="font-serif text-2xl text-[#0F172A] mb-3">Certificate Not Found</h1>
          <p className="text-[#64748B]">The credential ID <span className="font-mono text-sm bg-slate-100 px-2 py-1 rounded">{credentialId}</span> could not be verified.</p>
          <p className="text-[#64748B] mt-4 text-sm">For enquiries, please contact <a href="mailto:effectivealtruism@lsesu.org" className="text-[#0EA5A4] hover:underline">effectivealtruism@lsesu.org</a></p>
        </div>
      </div>
    );
  }

  const status = statusConfig[certificate.status] || statusConfig.pending;
  const StatusIcon = status.icon;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-6 py-6">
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

      <main className="max-w-3xl mx-auto px-6 py-12">
        {/* Title Section */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-3xl md:text-4xl text-[#0F172A] mb-3">Certificate Verification</h1>
          <p className="text-[#64748B] text-lg">AI and Governance Fellowship</p>
        </div>

        {/* Intro Text */}
        <div className="bg-white rounded-2xl border border-slate-100 p-8 mb-8">
          <p className="text-[#64748B] leading-relaxed">
            This page verifies the award of a certificate for the AI and Governance Fellowship,
            organised by LSESU Effective Altruism.
          </p>
          <p className="text-[#64748B] leading-relaxed mt-4">
            Certificates are issued only to participants who successfully completed the
            academic and participatory requirements of the fellowship.
          </p>
        </div>

        {/* Status Badge */}
        <div className={`${status.bg} ${status.border} border rounded-xl p-4 mb-8 flex items-center justify-center gap-3`}>
          <StatusIcon className={`w-5 h-5 ${status.color}`} />
          <span className={`font-medium ${status.color}`}>Status: {status.label}</span>
        </div>

        {/* Verification Panel */}
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden mb-8">
          <div className="px-8 py-6 border-b border-slate-100">
            <h2 className="font-serif text-xl text-[#0F172A]">Verification Details</h2>
          </div>

          <div className="p-8">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <p className="text-xs tracking-widest text-[#64748B] uppercase mb-2">Participant Name</p>
                <p className="text-[#0F172A] text-lg font-medium">{certificate.participant_name}</p>
              </div>

              <div>
                <p className="text-xs tracking-widest text-[#64748B] uppercase mb-2">Programme</p>
                <p className="text-[#0F172A]">{certificate.programme || 'AI and Governance Fellowship'}</p>
              </div>

              <div>
                <p className="text-xs tracking-widest text-[#64748B] uppercase mb-2">Cohort</p>
                <p className="text-[#0F172A]">{certificate.cohort}</p>
              </div>

              <div>
                <p className="text-xs tracking-widest text-[#64748B] uppercase mb-2">Dates</p>
                <p className="text-[#0F172A]">
                  {certificate.start_date && certificate.end_date
                    ? `${format(new Date(certificate.start_date), 'd MMMM')} – ${format(new Date(certificate.end_date), 'd MMMM yyyy')}`
                    : '—'}
                </p>
              </div>

              <div>
                <p className="text-xs tracking-widest text-[#64748B] uppercase mb-2">Focus Area</p>
                <p className="text-[#0F172A]">{certificate.focus_area || 'AI policy, ethics and governance'}</p>
              </div>

              <div>
                <p className="text-xs tracking-widest text-[#64748B] uppercase mb-2">Issued By</p>
                <p className="text-[#0F172A]">LSESU Effective Altruism</p>
              </div>

              <div>
                <p className="text-xs tracking-widest text-[#64748B] uppercase mb-2">Credential ID</p>
                <p className="text-[#0F172A] font-mono">{certificate.credential_id}</p>
              </div>

              <div>
                <p className="text-xs tracking-widest text-[#64748B] uppercase mb-2">Issue Date</p>
                <p className="text-[#0F172A]">
                  {certificate.issued_date
                    ? format(new Date(certificate.issued_date), 'd MMMM yyyy')
                    : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Download Button */}
        {certificate.pdf_url && certificate.status === 'issued' && (
          <div className="text-center mb-12">
            <a href={certificate.pdf_url} target="_blank" rel="noopener noreferrer">
              <Button className="bg-[#0EA5A4] hover:bg-[#0D9695] text-white px-8 py-6 text-base rounded-xl">
                <Download className="w-5 h-5 mr-2" />
                Download Certificate (PDF)
              </Button>
            </a>
          </div>
        )}

        {/* About Section */}
        <div className="bg-slate-50 rounded-2xl p-8 mb-8">
          <h3 className="font-serif text-lg text-[#0F172A] mb-4">About the Fellowship</h3>
          <div className="text-[#64748B] text-sm leading-relaxed space-y-4">
            <p>
              The AI and Governance Fellowship is a structured, academic, discussion-based programme
              designed to introduce participants to core debates in artificial intelligence policy,
              ethics, and governance.
            </p>
            <p>
              The fellowship is organised around a defined syllabus and combines guided readings,
              seminar-style discussions, applied analytical exercises, and an individual final project.
              Participants engage critically with academic literature, policy reports, government
              publications, and industry perspectives.
            </p>
            <p>
              Across the fellowship, participants examine competing visions of advanced AI, economic
              and societal risks, AI alignment and safety, and national and international governance
              frameworks including UK, EU, US, and global cases.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-[#64748B] border-t border-slate-100 pt-8">
          <p>This certificate is verifiable through this page.</p>
          <p className="mt-2">
            For verification enquiries, please contact{' '}
            <a href="mailto:effectivealtruism@lsesu.org" className="text-[#0EA5A4] hover:underline">
              effectivealtruism@lsesu.org
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
