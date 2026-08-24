import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Shield, Edit, Trash2, Eye, EyeOff, ChevronUp, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import ProjectForm from '@/components/projects/ProjectForm';

export default function AdminProjects() {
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

  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list('sort_order'),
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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <Card className="w-full max-w-md border-slate-100">
          <CardHeader className="text-center pb-4">
            <Shield className="w-12 h-12 text-[#0EA5A4] mx-auto mb-4" />
            <CardTitle className="font-serif text-2xl text-[#0F172A]">Admin Access</CardTitle>
            <p className="text-sm text-[#64748B] mt-2">Enter admin password to manage projects</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                disabled={validating}
                required
              />
              <Button
                type="submit"
                disabled={validating}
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
                <h1 className="font-serif text-xl text-[#0F172A]">Projects Administration</h1>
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
        <Card className="border-slate-100">
          <CardHeader>
            <CardTitle className="font-serif text-2xl text-[#0F172A]">
              Manage Projects
            </CardTitle>
          </CardHeader>
          <CardContent>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="border-slate-100">
                <CardHeader>
                  <CardTitle className="font-serif text-xl text-[#0F172A]">
                    {editingProject ? 'Edit Project' : 'Create Project'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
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

              <Card className="border-slate-100">
                <CardHeader>
                  <CardTitle className="font-serif text-xl text-[#0F172A]">
                    All Projects ({projects.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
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
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
