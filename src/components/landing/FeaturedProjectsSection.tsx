import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectCard } from '@/components/project/ProjectCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { DEMO_MODE } from '@/config/demoMode';
import { projectLiveApi } from '@/services/dashboardApiService';
import { getProjects } from '@/services/projectService';
import type { PlottingProject } from '@/types/project';

interface FeaturedProjectsSectionProps {
  projects?: PlottingProject[];
}

export function FeaturedProjectsSection({ projects }: FeaturedProjectsSectionProps) {
  const { data: liveProjects = [] } = useQuery({
    queryKey: ['home-live-projects'],
    queryFn: () => projectLiveApi.fetchPublicProjects(),
    enabled: !DEMO_MODE && !projects,
  });

  const displayProjects =
    projects && projects.length > 0
      ? projects
      : DEMO_MODE
        ? getProjects()
        : liveProjects;

  return (
    <section
      id="featured-projects"
      className="border-t border-[#E5EAE7] bg-[#F5F7F6] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Township Developments (Demo)"
          title="Discover Plotted Developments"
          description="Explore developer-backed plotting projects with unit-level inventory and interactive site plans."
          action={
            <Link
              to="/plots/search?tab=projects&listingType=township"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#08745B] hover:text-[#123C32]"
            >
              <span>All Township Plots</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
