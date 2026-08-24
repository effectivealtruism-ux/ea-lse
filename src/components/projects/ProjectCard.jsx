import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function ProjectCard({ project, cohortName }) {
  return (
    <Link to={`${createPageUrl('ProjectDetail')}?id=${project.id}`}>
      <Card className="border-slate-100 hover:shadow-lg transition-all duration-300 h-full">
        {project.thumbnail_url && (
          <div className="w-full h-48 overflow-hidden rounded-t-lg">
            <img
              src={project.thumbnail_url}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <CardContent className="pt-6">
          <h3 className="font-serif text-lg text-[#0F172A] mb-2 line-clamp-2">
            {project.title}
          </h3>
          <p className="text-sm text-[#64748B] mb-3">{project.authors}</p>
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge variant="outline" className="text-xs">
              {cohortName}
            </Badge>
            {project.tags?.slice(0, 3).map((tag, i) => (
              <Badge key={i} className="bg-[#0EA5A4]/10 text-[#0EA5A4] text-xs">
                {tag}
              </Badge>
            ))}
          </div>
          {project.summary && (
            <p className="text-sm text-[#64748B] line-clamp-2">
              {project.summary}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
