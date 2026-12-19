import type { PlotLegalDetails, PlotFacing } from '@/types/property';

export type ProjectStatus = 'New Launch' | 'Under Development' | 'Ready to Register';

export type ProjectPlotUnitStatus = 'available' | 'reserved' | 'sold' | 'blocked';

export interface ProjectPlotUnit {
  plotNumber: string;
  block: string;
  areaSqYd: number;
  dimensions: string;
  facing: PlotFacing;
  priceDisplay: string;
  status: ProjectPlotUnitStatus;
  isCorner?: boolean;
}

export interface PlottingProject {
  id: string;
  slug: string;
  name: string;
  developerName: string;
  developerExperience: string;
  location: string;
  locality: string;
  city: string;
  totalPlots: number;
  availablePlots: number;
  soldPlots: number;
  reservedPlots: number;
  priceRangeDisplay: string;
  plotSizesDisplay: string;
  status: ProjectStatus;
  description: string;
  amenities: string[];
  imageUrl: string;
  gallery: string[];
  layoutImageUrl?: string;
  legal: Pick<
    PlotLegalDetails,
    | 'reraApplicable'
    | 'reraStatus'
    | 'reraNumber'
    | 'approvingAuthority'
    | 'layoutApprovalStatus'
    | 'pattaRegistryInfo'
    | 'titleVerificationStatus'
  >;
  units: ProjectPlotUnit[];
}

export interface LocationDiscoveryItem {
  id: string;
  name: string;
  corridorNote: string;
  imageUrl: string;
  imageAlt: string;
  listingCount?: number;
}
