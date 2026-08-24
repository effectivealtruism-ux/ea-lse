import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Shield, FileText, Users, Plus, Edit, Trash2, Eye, EyeOff, ChevronUp, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import CertificateForm from '@/components/admin/CertificateForm';
import CertificateTable from '@/components/admin/CertificateTable';
import ProjectForm from '@/components/projects/ProjectForm';

const COHORTS = [
  { label: 'All Cohorts', code: 'all' },
  { label: 'Autumn 2025', code: 'AUT25' },
  { label: 'Spring 2026', code: 'SPR26' },
  { label: 'Summer 2026', code: 'SUM26' },
];

export default function Admin() {
  const [selectedCohort, setSelectedCohort] = useState('all');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [validating, setValidating] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const queryClient = useQueryClient();

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setValidating(true);
    try {
      const response = await base44.functions.invoke('validateAdminPassword', { password });
      if (response.data.valid) {
        setIsAuthenticated(true);
        sessionStorage.setItem('admin_auth', 'true');
        toast.success('Access granted');
      } else {
        toast.error('Incorrect password');
      }
    } catch (error) {
      toast.error('Authentication failed');
    } finally {
      setValidating(false);
      setPassword('');
    }
  };

  useEffect(() => {
    const stored = sessionStorage.getItem('admin_auth');
    if (stored === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const { data: certificates = [], isLoading } = useQuery({
    queryKey: ['certificates'],
    queryFn: () => base44.entities.Certificate.list('-created_date'),
    enabled: isAuthenticated,
  });

  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('sort_order'),
    enabled: isAuthenticated,
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Certificate.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
      toast.success('Certificate created successfully');
    },
    onError: () => {
      toast.error('Failed to create certificate');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Certificate.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
      toast.success('Certificate updated');
    },
    onError: () => {
      toast.error('Failed to update certificate');
    },
  });

  const createProjectMutation = useMutation({
    mutationFn: (data) => base44.entities.Project.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project created');
      setEditingProject(null);
    },
  });

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Project.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project updated');
      setEditingProject(null);
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (id) => base44.entities.Project.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted');
    },
  });

  const moveProject = async (project, direction) => {
    const cohortProjects = projects
      .filter(p => p.cohort === project.cohort)
      .sort((a, b) => a.sort_order - b.sort_order);

    const currentIndex = cohortProjects.findIndex(p => p.id === project.id);
    if (
      (direction === 'up' && currentIndex === 0) ||
      (direction === 'down' && currentIndex === cohortProjects.length - 1)
    ) {
      return;
    }

    const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    const swapProject = cohortProjects[swapIndex];

    await Promise.all([
      base44.entities.Project.update(project.id, { sort_order: swapProject.sort_order }),
      base44.entities.Project.update(swapProject.id, { sort_order: project.sort_order }),
    ]);

    queryClient.invalidateQueries({ queryKey: ['projects'] });
  };

  const getCohortCount = (cohortCode) => {
    if (cohortCode === 'all') return certificates.length;
    return certificates.filter(c => c.cohort_code === cohortCode).length;
  };

  const stats = {
    total: certificates.length,
    issued: certificates.filter(c => c.status === 'issued').length,
    pending: certificates.filter(c => c.status === 'pending').length,
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <Card className="w-full max-w-md border-slate-100">
          <CardHeader className="text-center pb-4">
            <Shield className="w-12 h-12 text-[#0EA5A4] mx-auto mb-4" />
            <CardTitle className="font-serif text-2xl text-[#0F172A]">Administrator Access</CardTitle>
            <p className="text-sm text-[#64748B] mt-2">
              Enter the admin password to access the certificate management system.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <Label htmlFor="password" className="text-xs tracking-widest text-[#64748B] uppercase">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="mt-2 border-slate-200 focus:border-[#0EA5A4] focus:ring-[#0EA5A4]"
                  disabled={validating}
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={validating || !password}
                className="w-full bg-[#0EA5A4] hover:bg-[#0D9695] text-white py-6"
              >
                {validating ? 'Validating...' : 'Access Dashboard'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/lsesu-ea-logo.png"
                alt="LSESU EA"
                className="h-12 w-auto"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <div>
                <p className="text-xs tracking-widest text-[#64748B] uppercase">LSESU Effective Altruism</p>
                <h1 className="font-serif text-xl text-[#0F172A]">Certificate Administration</h1>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#64748B]">
              <Shield className="w-4 h-4 text-[#0EA5A4]" />
              Admin Access
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-slate-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs tracking-widest text-[#64748B] uppercase">Total Certificates</p>
                  <p className="text-3xl font-serif text-[#0F172A] mt-1">{stats.total}</p>
                </div>
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-[#64748B]" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs tracking-widest text-[#64748B] uppercase">Issued</p>
                  <p className="text-3xl font-serif text-emerald-600 mt-1">{stats.issued}</p>
                </div>
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-100">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs tracking-widest text-[#64748B] uppercase">Pending</p>
                  <p className="text-3xl font-serif text-amber-600 mt-1">{stats.pending}</p>
                </div>
                <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="certificates" className="space-y-6">
          <TabsList className="bg-white border border-slate-100 p-1">
            <TabsTrigger value="certificates" className="data-[state=active]:bg-slate-100">
              <FileText className="w-4 h-4 mr-2" />
              Certificates
            </TabsTrigger>
            <TabsTrigger value="create" className="data-[state=active]:bg-slate-100">
              <Plus className="w-4 h-4 mr-2" />
              Issue New Certificate
            </TabsTrigger>
            <TabsTrigger value="projects" className="data-[state=active]:bg-slate-100">
              <FileText className="w-4 h-4 mr-2" />
              Projects
            </TabsTrigger>
            <TabsTrigger value="createProject" className="data-[state=active]:bg-slate-100">
              <Plus className="w-4 h-4 mr-2" />
              Issue New Project
            </TabsTrigger>
          </TabsList>

          <TabsContent value="certificates">
            <Card className="border-slate-100">
              <CardHeader className="border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-serif text-xl text-[#0F172A]">
                    Issued Credentials
                  </CardTitle>
                  <Select value={selectedCohort} onValueChange={setSelectedCohort}>
                    <SelectTrigger className="w-48 border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COHORTS.map((cohort) => (
                        <SelectItem key={cohort.code} value={cohort.code}>
                          {cohort.label} ({getCohortCount(cohort.code)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="p-12 text-center text-[#64748B]">Loading certificates...</div>
                ) : (
                  <CertificateTable
                    certificates={certificates}
                    selectedCohort={selectedCohort}
                    onUpdate={(id, data) => updateMutation.mutate({ id, data })}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create">
            <Card className="border-slate-100 max-w-xl">
              <CardHeader className="border-b border-slate-100">
                <CardTitle className="font-serif text-xl text-[#0F172A]">
                  Issue New Certificate
                </CardTitle>
                <p className="text-sm text-[#64748B] mt-1">
                  Create a new certificate record. A unique Credential ID will be generated automatically.
                </p>
              </CardHeader>
              <CardContent className="pt-6">
                <CertificateForm
                  onSubmit={(data) => createMutation.mutate(data)}
                  isLoading={createMutation.isPending}
                  existingCount={certificates.length}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="projects">
            <Card className="border-slate-100">
              <CardHeader className="border-b border-slate-100">
                <CardTitle className="font-serif text-xl text-[#0F172A]">
                  All Projects ({projects.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {projectsLoading ? (
                  <div className="p-12 text-center text-[#64748B]">Loading projects...</div>
                ) : projects.length === 0 ? (
                  <div className="p-12 text-center text-[#64748B]">No projects yet</div>
                ) : (
                  <div className="max-h-[600px] overflow-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Project</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {projects.map((project) => (
                          <TableRow key={project.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium text-sm">{project.title}</p>
                                <p className="text-xs text-[#64748B]">{project.authors}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              {project.published ? (
                                <Badge className="bg-emerald-100 text-emerald-700">
                                  <Eye className="w-3 h-3 mr-1" />
                                  Published
                                </Badge>
                              ) : (
                                <Badge variant="outline">
                                  <EyeOff className="w-3 h-3 mr-1" />
                                  Draft
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => moveProject(project, 'up')}
                                >
                                  <ChevronUp className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => moveProject(project, 'down')}
                                >
                                  <ChevronDown className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => setEditingProject(project)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => {
                                    if (confirm('Delete this project?')) {
                                      deleteProjectMutation.mutate(project.id);
                                    }
                                  }}
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="createProject">
            <Card className="border-slate-100 max-w-xl">
              <CardHeader className="border-b border-slate-100">
                <CardTitle className="font-serif text-xl text-[#0F172A]">
                  {editingProject ? 'Edit Project' : 'Issue New Project'}
                </CardTitle>
                <p className="text-sm text-[#64748B] mt-1">
                  Create a new project record for a cohort.
                </p>
              </CardHeader>
              <CardContent className="pt-6">
                <ProjectForm
                  onSubmit={(data) => {
                    if (editingProject) {
                      updateProjectMutation.mutate({ id: editingProject.id, data });
                    } else {
                      createProjectMutation.mutate(data);
                    }
                  }}
                  isLoading={createProjectMutation.isPending || updateProjectMutation.isPending}
                  initialData={editingProject}
                />
                {editingProject && (
                  <Button
                    variant="outline"
                    onClick={() => setEditingProject(null)}
                    className="w-full mt-3"
                  >
                    Cancel Edit
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>

        {/* Footer Note */}
        <div className="mt-12 text-center text-sm text-[#64748B] border-t border-slate-100 pt-8">
          <p>Certificate wording must match the verification page exactly.</p>
          <p className="mt-1">Verification pages remain accessible permanently. Issued Credential IDs cannot be deleted.</p>
        </div>
      </main>
    </div>
  );
}
