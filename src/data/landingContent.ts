import { REFERENCE_MEDIA } from '@/data/mediaAssets';
import type { LocationDiscoveryItem } from '@/types/project';
import type { PlotCategory, SearchTab } from '@/types/property';

export const SEARCH_TABS: readonly { id: SearchTab; label: string; defaultCategory: PlotCategory | '' }[] = [
  { id: 'buy-plots', label: 'Buy Plots', defaultCategory: 'Residential' },
  { id: 'projects', label: 'Projects', defaultCategory: '' },
  { id: 'agricultural-land', label: 'Agricultural Land', defaultCategory: 'Agricultural' },
  { id: 'commercial-land', label: 'Commercial Land', defaultCategory: 'Commercial' },
] as const;

export const PLOT_CATEGORIES: readonly PlotCategory[] = [
  'Residential',
  'Commercial',
  'Agricultural',
  'Industrial',
] as const;

export const BUDGET_OPTIONS = [
  { value: '', label: 'Budget' },
  { value: 'under-25l', label: 'Under ₹25L' },
  { value: '25l-50l', label: '₹25L – ₹50L' },
  { value: '50l-1cr', label: '₹50L – ₹1 Cr' },
  { value: '1cr-plus', label: '₹1 Cr+' },
] as const;

export const AREA_OPTIONS = [
  { value: '', label: 'Plot Area' },
  { value: 'under-100', label: 'Up to 100 sq.yd' },
  { value: '100-200', label: '100 – 200 sq.yd' },
  { value: '200-400', label: '200 – 400 sq.yd' },
  { value: '400-plus', label: '400+ sq.yd' },
] as const;

/**
 * Jaipur corridor discovery categories.
 * Images are generic plotted-land reference visuals and are explicitly labeled
 * as illustrative plot photography rather than locality-specific project claims.
 */
export const JAIPUR_LOCATIONS: readonly LocationDiscoveryItem[] = [
  {
    id: 'jagatpura',
    name: 'Jagatpura',
    corridorNote: 'South-East residential plotting belt',
    imageUrl: REFERENCE_MEDIA.plottedDevelopmentOne.url,
    imageAlt: 'Illustrative plotted residential layout representing land discovery in Jagatpura',
  },
  {
    id: 'ajmer-road',
    name: 'Ajmer Road',
    corridorNote: 'Township & expressway growth corridor',
    imageUrl: REFERENCE_MEDIA.plottedDevelopmentTwo.url,
    imageAlt: 'Illustrative demarcated land plots representing Ajmer Road discovery',
  },
  {
    id: 'tonk-road',
    name: 'Tonk Road',
    corridorNote: 'Commercial & residential land corridor',
    imageUrl: REFERENCE_MEDIA.plottedDevelopmentThree.url,
    imageAlt: 'Illustrative plotted township development representing Tonk Road discovery',
  },
  {
    id: 'vaishali-nagar',
    name: 'Vaishali Nagar',
    corridorNote: 'West Jaipur urban residential zone',
    imageUrl: REFERENCE_MEDIA.plottedLandAdditional.url,
    imageAlt: 'Illustrative vacant residential plot representing Vaishali Nagar discovery',
  },
  {
    id: 'mansarovar',
    name: 'Mansarovar',
    corridorNote: 'Established sector & extension belt',
    imageUrl: REFERENCE_MEDIA.heroAerialPlot.url,
    imageAlt: 'Illustrative aerial plot layout representing Mansarovar discovery',
  },
  {
    id: 'sikar-road',
    name: 'Sikar Road',
    corridorNote: 'North corridor residential & industrial land',
    imageUrl: REFERENCE_MEDIA.plottedDevelopmentOne.url,
    imageAlt: 'Illustrative plotted layout representing Sikar Road discovery',
  },
] as const;
