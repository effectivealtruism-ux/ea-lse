import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Loader2, X, Plus, Upload } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

// Generate cohorts from 2025 to 2100
const generateCohorts = () => {
  const cohorts = [];
  for (let year = 2025; year <= 2100; year++) {
    cohorts.push(
      { label: `Autumn ${year}` },
      { label: `Spring ${year + 1}` },
      { label: `Summer ${year + 1}` }
    );
  }
  return cohorts;
};

const COHORTS = generateCohorts();

export default function ProjectForm({ onSubmit, isLoading, initialData = null, preSelectedCohort = null }) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [cohort, setCohort] = useState(initialData?.cohort || preSelectedCohort || '');
  const [authors, setAuthors] = useState(initialData?.authors || '');
  const [tags, setTags] = useState(initialData?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [summary, setSummary] = useState(initialData?.summary || '');
  const [deliverables, setDeliverables] = useState(initialData?.deliverables || []);
  const [thumbnailUrl, setThumbnailUrl] = useState(initialData?.thumbnail_url || '');
  const [videoUrl, setVideoUrl] = useState(initialData?.video_url || '');
  const [galleryImages, setGalleryImages] = useState(initialData?.gallery_images || []);
  const [published, setPublished] = useState(initialData?.published || false);
  const [uploading, setUploading] = useState(false);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleAddDeliverable = () => {
    setDeliverables([...deliverables, { label: '', type: 'url', value: '' }]);
  };

  const handleRemoveDeliverable = (index) => {
    setDeliverables(deliverables.filter((_, i) => i !== index));
  };

  const handleDeliverableChange = (index, field, value) => {
    const updated = [...deliverables];
    updated[index][field] = value;
    setDeliverables(updated);
  };

  const handleDeliverableFileUpload = async (index, file) => {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      handleDeliverableChange(index, 'value', file_url);
      toast.success('File uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleFileUpload = async (file, type) => {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      if (type === 'thumbnail') {
        setThumbnailUrl(file_url);
      } else if (type === 'gallery') {
        setGalleryImages([...galleryImages, file_url]);
      }
      toast.success('File uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      title: title.trim(),
      cohort: cohort,
      authors: authors.trim(),
      tags,
      summary: summary.trim(),
      deliverables: deliverables.filter(d => d.label && d.value),
      thumbnail_url: thumbnailUrl || null,
      video_url: videoUrl || null,
      gallery_images: galleryImages,
      published,
      sort_order: initialData?.sort_order || 0,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label htmlFor="title" className="text-xs tracking-widest text-[#64748B] uppercase">
          Project Title
        </Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter project title"
          className="mt-2 border-slate-200 focus:border-[#0EA5A4] focus:ring-[#0EA5A4]"
          required
        />
      </div>

      <div>
        <Label htmlFor="cohort" className="text-xs tracking-widest text-[#64748B] uppercase">
          Cohort
        </Label>
        <Select value={cohort} onValueChange={setCohort} required>
          <SelectTrigger className="mt-2 border-slate-200">
            <SelectValue placeholder="Select cohort" />
          </SelectTrigger>
          <SelectContent className="max-h-60">
            {COHORTS.map((c) => (
              <SelectItem key={c.label} value={c.label}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="authors" className="text-xs tracking-widest text-[#64748B] uppercase">
          Authors
        </Label>
        <Input
          id="authors"
          value={authors}
          onChange={(e) => setAuthors(e.target.value)}
          placeholder="e.g., John Doe, Jane Smith"
          className="mt-2 border-slate-200 focus:border-[#0EA5A4] focus:ring-[#0EA5A4]"
          required
        />
      </div>

      <div>
        <Label className="text-xs tracking-widest text-[#64748B] uppercase">
          Tags
        </Label>
        <div className="flex gap-2 mt-2">
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
            placeholder="Add tag (e.g., Policy, Safety)"
            className="border-slate-200 focus:border-[#0EA5A4] focus:ring-[#0EA5A4]"
          />
          <Button type="button" onClick={handleAddTag} variant="outline">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {tags.map((tag, i) => (
              <Badge key={i} className="bg-[#0EA5A4]/10 text-[#0EA5A4] gap-2">
                {tag}
                <button type="button" onClick={() => handleRemoveTag(tag)}>
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div>
        <Label htmlFor="summary" className="text-xs tracking-widest text-[#64748B] uppercase">
          Summary
        </Label>
        <Textarea
          id="summary"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="One-paragraph project summary"
          className="mt-2 border-slate-200 focus:border-[#0EA5A4] focus:ring-[#0EA5A4]"
          rows={4}
        />
      </div>

      <div>
        <Label className="text-xs tracking-widest text-[#64748B] uppercase">
          Deliverables
        </Label>
        <div className="space-y-3 mt-2">
          {deliverables.map((deliverable, i) => (
            <div key={i} className="flex gap-2 items-center">
              <Input
                placeholder="Label (e.g., PDF)"
                value={deliverable.label}
                onChange={(e) => handleDeliverableChange(i, 'label', e.target.value)}
                className="w-32 border-slate-200"
              />
              <div className="flex-1 flex gap-2">
                <Input
                  placeholder="URL or upload file"
                  value={deliverable.value}
                  onChange={(e) => handleDeliverableChange(i, 'value', e.target.value)}
                  className="flex-1 border-slate-200"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => document.getElementById(`deliverable-file-${i}`).click()}
                  disabled={uploading}
                  title="Upload file"
                >
                  <Upload className="w-4 h-4" />
                </Button>
                <input
                  id={`deliverable-file-${i}`}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleDeliverableFileUpload(i, file);
                  }}
                />
              </div>
              <Button type="button" variant="outline" size="icon" onClick={() => handleRemoveDeliverable(i)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={handleAddDeliverable} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Add Deliverable
          </Button>
        </div>
      </div>

      <div>
        <Label className="text-xs tracking-widest text-[#64748B] uppercase">
          Thumbnail Image (Optional)
        </Label>
        <div className="mt-2 space-y-2">
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'thumbnail')}
            disabled={uploading}
            className="border-slate-200"
          />
          {thumbnailUrl && (
            <div className="relative w-full h-32 rounded-lg overflow-hidden">
              <img src={thumbnailUrl} alt="Thumbnail" className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="videoUrl" className="text-xs tracking-widest text-[#64748B] uppercase">
          Video URL (Optional)
        </Label>
        <Input
          id="videoUrl"
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="YouTube or Vimeo URL"
          className="mt-2 border-slate-200 focus:border-[#0EA5A4] focus:ring-[#0EA5A4]"
        />
      </div>

      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
        <div>
          <Label className="text-xs tracking-widest text-[#64748B] uppercase">
            Published
          </Label>
          <p className="text-sm text-[#64748B] mt-1">Make this project visible to the public</p>
        </div>
        <Switch checked={published} onCheckedChange={setPublished} />
      </div>

      <Button
        type="submit"
        disabled={isLoading || !title.trim() || !cohort || !authors.trim()}
        className="w-full bg-[#0EA5A4] hover:bg-[#0D9695] text-white py-6"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            {initialData ? 'Updating...' : 'Creating...'}
          </>
        ) : (
          initialData ? 'Update Project' : 'Create Project'
        )}
      </Button>
    </form>
  );
}
