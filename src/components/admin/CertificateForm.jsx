import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

// Generate cohorts from 2025 to 2100
const generateCohorts = () => {
  const cohorts = [];
  for (let year = 2025; year <= 2100; year++) {
    const yearShort = year.toString().slice(-2);
    cohorts.push(
      { label: `Autumn ${year}`, code: `AUT${yearShort}`, start: `${year}-10-01`, end: `${year}-12-15` },
      { label: `Spring ${year + 1}`, code: `SPR${(year + 1).toString().slice(-2)}`, start: `${year + 1}-01-15`, end: `${year + 1}-03-31` },
      { label: `Summer ${year + 1}`, code: `SUM${(year + 1).toString().slice(-2)}`, start: `${year + 1}-04-15`, end: `${year + 1}-06-30` }
    );
  }
  return cohorts;
};

const COHORTS = generateCohorts();

export default function CertificateForm({ onSubmit, isLoading, existingCount }) {
  const [participantName, setParticipantName] = useState('');
  const [selectedCohort, setSelectedCohort] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const cohort = COHORTS.find(c => c.code === selectedCohort);
    if (!cohort || !participantName.trim()) return;

    const sequenceNumber = String((existingCount || 0) + 1).padStart(3, '0');
    const credentialId = `AIGF-${cohort.code}-${sequenceNumber}`;

    onSubmit({
      participant_name: participantName.trim(),
      cohort: cohort.label,
      cohort_code: cohort.code,
      credential_id: credentialId,
      programme: 'AI and Governance Fellowship',
      focus_area: 'AI policy, ethics and governance',
      start_date: cohort.start,
      end_date: cohort.end,
      status: 'pending',
    });

    setParticipantName('');
    setSelectedCohort('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label htmlFor="name" className="text-xs tracking-widest text-[#64748B] uppercase">
          Participant Full Name
        </Label>
        <Input
          id="name"
          value={participantName}
          onChange={(e) => setParticipantName(e.target.value)}
          placeholder="Enter full name as it should appear on certificate"
          className="mt-2 border-slate-200 focus:border-[#0EA5A4] focus:ring-[#0EA5A4]"
          required
        />
      </div>

      <div>
        <Label htmlFor="cohort" className="text-xs tracking-widest text-[#64748B] uppercase">
          Cohort
        </Label>
        <Select value={selectedCohort} onValueChange={setSelectedCohort} required>
          <SelectTrigger className="mt-2 border-slate-200 focus:border-[#0EA5A4] focus:ring-[#0EA5A4]">
            <SelectValue placeholder="Select cohort" />
          </SelectTrigger>
          <SelectContent>
            {COHORTS.map((cohort) => (
              <SelectItem key={cohort.code} value={cohort.code}>
                {cohort.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        type="submit"
        disabled={isLoading || !participantName.trim() || !selectedCohort}
        className="w-full bg-[#0EA5A4] hover:bg-[#0D9695] text-white py-6"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Creating Certificate...
          </>
        ) : (
          'Create Certificate'
        )}
      </Button>
    </form>
  );
}
