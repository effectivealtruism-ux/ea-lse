import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ExternalLink, FileText, Github, Users, Calendar } from 'lucide-react';

export default function ProjectDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get('id');

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => base44.entities.Project.filter({ id: projectId }),
    enabled: !!projectId,
  });

  const projectData = project?.[0];

  if (projectLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-[#64748B]">Loading project...</div>
      </div>
    );
  }

  if (!projectData) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="text-center">
          <h1 className="font-serif text-2xl text-[#0F172A] mb-3">Project Not Found</h1>
          <p className="text-[#64748B]">The requested project could not be found.</p>
        </div>
      </div>
    );
  }

  const getDeliverableIcon = (label) => {
    const lower = label.toLowerCase();
    if (lower.includes('github')) return Github;
    return FileText;
  };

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

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Thumbnail */}
        {projectData.thumbnail_url && (
          <div className="mb-8 rounded-2xl overflow-hidden">
            <img
              src={projectData.thumbnail_url}
              alt={projectData.title}
              className="w-full h-64 md:h-96 object-cover"
            />
          </div>
        )}

        {/* Title & Meta */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl md:text-4xl text-[#0F172A] mb-4">
            {projectData.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-[#64748B] mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{projectData.authors}</span>
            </div>
            {projectData.cohort && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{projectData.cohort}</span>
              </div>
            )}
          </div>

          {projectData.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {projectData.tags.map((tag, i) => (
                <Badge key={i} className="bg-[#0EA5A4]/10 text-[#0EA5A4]">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Summary */}
        {projectData.summary && (
          <Card className="border-slate-100 mb-8">
            <CardContent className="pt-6">
              <h2 className="font-serif text-xl text-[#0F172A] mb-4">Summary</h2>
              <p className="text-[#64748B] leading-relaxed whitespace-pre-wrap">
                {projectData.summary}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Deliverables */}
        {projectData.deliverables?.length > 0 && (
          <Card className="border-slate-100 mb-8">
            <CardContent className="pt-6">
              <h2 className="font-serif text-xl text-[#0F172A] mb-4">Deliverables</h2>
              <div className="grid md:grid-cols-2 gap-3">
                {projectData.deliverables.map((deliverable, i) => {
                  const Icon = getDeliverableIcon(deliverable.label);
                  return (
                    <a
                      key={i}
                      href={deliverable.value}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <Button
                        variant="outline"
                        className="w-full justify-start gap-3 h-auto py-3"
                      >
                        <Icon className="w-5 h-5 text-[#0EA5A4]" />
                        <span>{deliverable.label}</span>
                        <ExternalLink className="w-4 h-4 ml-auto text-[#64748B]" />
                      </Button>
                    </a>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Video */}
        {projectData.video_url && (
          <Card className="border-slate-100 mb-8">
            <CardContent className="pt-6">
              <h2 className="font-serif text-xl text-[#0F172A] mb-4">Video</h2>
              <div className="aspect-video rounded-lg overflow-hidden">
                <iframe
                  src={projectData.video_url.replace('watch?v=', 'embed/')}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Gallery */}
        {projectData.gallery_images?.length > 0 && (
          <Card className="border-slate-100">
            <CardContent className="pt-6">
              <h2 className="font-serif text-xl text-[#0F172A] mb-4">Gallery</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {projectData.gallery_images.map((img, i) => (
                  <div key={i} className="rounded-lg overflow-hidden">
                    <img
                      src={img}
                      alt={`Gallery ${i + 1}`}
                      className="w-full h-48 object-cover"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
