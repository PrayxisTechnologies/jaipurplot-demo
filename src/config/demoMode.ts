/**
 * Global Demo Mode toggle for client presentation.
 * Set DEMO_MODE to false when switching over to live MongoDB + Express APIs.
 */
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

export const DEMO_DATA_NOTICE =
  'DEMO DATA – Approval and registration details are illustrative and have not been independently verified.';
