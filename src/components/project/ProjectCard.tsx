import { Building2, LayoutGrid, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';
import { LegalStatusBadge } from '@/components/ui/LegalStatusBadge';
import type { PlottingProject } from '@/types/project';

interface ProjectCardProps {
  project: PlottingProject;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const detailPath = `/projects/${project.slug}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-[#E5EAE7] bg-white transition-shadow hover:shadow-md">
      <Link to={detailPath} className="relative block aspect-[16/10] w-full overflow-hidden bg-[#F5F7F6]">
        <ImageWithFallback
          src={project.imageUrl}
          alt={`${project.name} plotted development`}
          className="transition-transform duration-300 group-hover:scale-102"
        />
        <span className="absolute top-2.5 left-2.5 rounded bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#123C32]">
          {project.status}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={detailPath}
            className="line-clamp-1 text-base font-semibold text-[#18231F] hover:text-[#08745B]"
          >
            {project.name}
          </Link>
        </div>

        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7771]">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-[#08745B]" aria-hidden="true" />
          <span className="line-clamp-1">{project.developerName}</span>
        </p>

        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#6B7771]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#08745B]" aria-hidden="true" />
          <span className="line-clamp-1">{project.location}</span>
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <LegalStatusBadge status={project.legal.reraStatus} />
          <LegalStatusBadge prefix="Layout" status={project.legal.layoutApprovalStatus} />
        </div>

        <div className="mt-3 grid grid-cols-2 divide-x divide-[#E5EAE7] rounded-md border border-[#E5EAE7] bg-[#F5F7F6] py-2.5 text-xs">
          <div className="px-3">
            <p className="text-[#6B7771]">Price Range (Demo)</p>
            <p className="mt-0.5 font-semibold text-[#18231F]">{project.priceRangeDisplay}</p>
          </div>
          <div className="px-3">
            <p className="text-[#6B7771]">Inventory (Demo)</p>
            <p className="mt-0.5 font-semibold text-[#08745B]">
              {project.availablePlots}/{project.totalPlots} Plots
            </p>
          </div>
        </div>

        <Link
          to={detailPath}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#08745B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#123C32]"
        >
          <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          <span>Explore Project &amp; Layout</span>
        </Link>
      </div>
    </article>
  );
}
