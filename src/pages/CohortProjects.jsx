import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Grid3x3 } from 'lucide-react';
import ProjectCard from '@/components/projects/ProjectCard';

export default function CohortProjects() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCohort, setSelectedCohort] = useState('all');
  const [selectedTag, setSelectedTag] = useState('all');

  const { data: allProjects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.filter({ published: true }, 'sort_order'),
  });

  const cohorts = React.useMemo(() => {
    const uniqueCohorts = [...new Set(allProjects.map(p => p.cohort))].sort();
    return uniqueCohorts.map(name => ({ name, id: name }));
  }, [allProjects]);

  const allTags = useMemo(() => {
    const tags = new Set();
    allProjects.forEach(p => p.tags?.forEach(tag => tags.add(tag)));
    return Array.from(tags).sort();
  }, [allProjects]);

  const filteredProjects = useMemo(() => {
    return allProjects.filter(project => {
      const matchesSearch = !searchQuery ||
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.authors.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCohort = selectedCohort === 'all' || project.cohort === selectedCohort;
      const matchesTag = selectedTag === 'all' || project.tags?.includes(selectedTag);

      return matchesSearch && matchesCohort && matchesTag;
    });
  }, [allProjects, searchQuery, selectedCohort, selectedTag]);

  const projectsByCohort = useMemo(() => {
    const grouped = {};
    filteredProjects.forEach(project => {
      if (!grouped[project.cohort]) {
        grouped[project.cohort] = [];
      }
      grouped[project.cohort].push(project);
    });
    return grouped;
  }, [filteredProjects]);

  const isLoading = projectsLoading;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-6">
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

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl md:text-4xl text-[#0F172A] mb-3">Cohort Projects</h1>
          <p className="text-[#64748B] text-lg">Explore projects created by each cohort</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <Input
                placeholder="Search projects, authors, or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-slate-200 focus:border-[#0EA5A4] focus:ring-[#0EA5A4]"
              />
            </div>

            <Select value={selectedCohort} onValueChange={setSelectedCohort}>
              <SelectTrigger className="border-slate-200">
                <SelectValue placeholder="All Cohorts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cohorts</SelectItem>
                {cohorts.map(cohort => (
                  <SelectItem key={cohort.name} value={cohort.name}>
                    {cohort.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedTag} onValueChange={setSelectedTag}>
              <SelectTrigger className="border-slate-200">
                <SelectValue placeholder="All Tags" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tags</SelectItem>
                {allTags.map(tag => (
                  <SelectItem key={tag} value={tag}>
                    {tag}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Projects by Cohort */}
        {isLoading ? (
          <div className="text-center py-12 text-[#64748B]">Loading projects...</div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-12">
            <Grid3x3 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-[#64748B]">No projects found matching your filters.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {cohorts.filter(cohort => projectsByCohort[cohort.name]?.length > 0).map(cohort => (
              <section key={cohort.name}>
                <div className="mb-6">
                  <h2 className="font-serif text-2xl text-[#0F172A] mb-2">{cohort.name}</h2>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {projectsByCohort[cohort.name].map(project => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      cohortName={cohort.name}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
