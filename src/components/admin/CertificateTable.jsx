import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Copy, ExternalLink, MoreHorizontal, Upload, CheckCircle, Clock, XCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';

const statusConfig = {
  issued: { icon: CheckCircle, color: 'bg-emerald-100 text-emerald-700', label: 'Issued' },
  pending: { icon: Clock, color: 'bg-amber-100 text-amber-700', label: 'Pending' },
  revoked: { icon: XCircle, color: 'bg-red-100 text-red-700', label: 'Revoked' },
};

export default function CertificateTable({ certificates, onUpdate, selectedCohort }) {
  const [uploadingId, setUploadingId] = useState(null);

  const filteredCertificates = selectedCohort === 'all'
    ? certificates
    : certificates.filter(c => c.cohort_code === selectedCohort);

  const handleCopyUrl = (credentialId) => {
    const url = `${window.location.origin}${createPageUrl('Verify')}?id=${credentialId}`;
    navigator.clipboard.writeText(url);
    toast.success('Verification URL copied to clipboard');
  };

  const handleStatusChange = async (certificate, newStatus) => {
    const updateData = { status: newStatus };
    if (newStatus === 'issued' && !certificate.issued_date) {
      updateData.issued_date = new Date().toISOString().split('T')[0];
    }
    await onUpdate(certificate.id, updateData);
  };

  const handleFileUpload = async (certificate, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingId(certificate.id);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await onUpdate(certificate.id, { pdf_url: file_url });
      toast.success('PDF uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload PDF');
    } finally {
      setUploadingId(null);
    }
  };

  const openVerificationPage = (credentialId) => {
    window.open(`${createPageUrl('Verify')}?id=${credentialId}`, '_blank');
  };

  if (filteredCertificates.length === 0) {
    return (
      <div className="text-center py-12 text-[#64748B]">
        <FileText className="w-12 h-12 mx-auto mb-4 opacity-30" />
        <p>No certificates found for this cohort.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-slate-100">
            <TableHead className="text-xs tracking-widest text-[#64748B] uppercase font-normal">Credential ID</TableHead>
            <TableHead className="text-xs tracking-widest text-[#64748B] uppercase font-normal">Participant</TableHead>
            <TableHead className="text-xs tracking-widest text-[#64748B] uppercase font-normal">Cohort</TableHead>
            <TableHead className="text-xs tracking-widest text-[#64748B] uppercase font-normal">Status</TableHead>
            <TableHead className="text-xs tracking-widest text-[#64748B] uppercase font-normal">PDF</TableHead>
            <TableHead className="text-xs tracking-widest text-[#64748B] uppercase font-normal text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredCertificates.map((certificate) => {
            const status = statusConfig[certificate.status] || statusConfig.pending;
            const StatusIcon = status.icon;

            return (
              <TableRow key={certificate.id} className="border-slate-100">
                <TableCell className="font-mono text-sm text-[#0F172A]">
                  {certificate.credential_id}
                </TableCell>
                <TableCell className="text-[#0F172A] font-medium">
                  {certificate.participant_name}
                </TableCell>
                <TableCell className="text-[#64748B]">
                  {certificate.cohort}
                </TableCell>
                <TableCell>
                  <Badge className={`${status.color} font-normal`}>
                    <StatusIcon className="w-3 h-3 mr-1" />
                    {status.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  {certificate.pdf_url ? (
                    <a
                      href={certificate.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0EA5A4] hover:underline text-sm"
                    >
                      View PDF
                    </a>
                  ) : (
                    <span className="text-[#64748B] text-sm">Not uploaded</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => openVerificationPage(certificate.credential_id)}>
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View Verification Page
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleCopyUrl(certificate.credential_id)}>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Verification URL
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <label className="flex items-center cursor-pointer">
                          <Upload className="w-4 h-4 mr-2" />
                          {uploadingId === certificate.id ? 'Uploading...' : 'Upload PDF'}
                          <Input
                            type="file"
                            accept=".pdf"
                            className="hidden"
                            onChange={(e) => handleFileUpload(certificate, e)}
                            disabled={uploadingId === certificate.id}
                          />
                        </label>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleStatusChange(certificate, 'issued')}
                        disabled={certificate.status === 'issued'}
                      >
                        <CheckCircle className="w-4 h-4 mr-2 text-emerald-600" />
                        Mark as Issued
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleStatusChange(certificate, 'pending')}
                        disabled={certificate.status === 'pending'}
                      >
                        <Clock className="w-4 h-4 mr-2 text-amber-600" />
                        Mark as Pending
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleStatusChange(certificate, 'revoked')}
                        disabled={certificate.status === 'revoked'}
                        className="text-red-600"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Revoke Certificate
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
