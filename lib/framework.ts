// lib/framework.ts
// Risk & Uncertainty (R&U) framework for CCS site characterization.
// Derived from Mahjour et al. 2023 (Carbon Capture Science & Technology),
// "A comprehensive review of operational R&U in carbon storage."
// Each question maps to a specific R&U category from the published Table 5.

export type RiskCategory =
  | 'site_characterization'
  | 'operational'
  | 'financial'
  | 'political'
  | 'social';

// Weighting from Mahjour et al. 2023 — % of CCS R&U literature
// devoted to each category. This drives the overall score weighting.
export const CATEGORY_WEIGHTS: Record<RiskCategory, number> = {
  site_characterization: 0.55,   // 55% — most critical
  operational: 0.164,            // 16.4%
  financial: 0.123,              // 12.3%
  political: 0.086,              // 8.6%
  social: 0.075,                 // 7.5%
};

export const CATEGORY_LABELS: Record<RiskCategory, string> = {
  site_characterization: 'Site Characterization',
  operational: 'Operational',
  financial: 'Financial',
  political: 'Political',
  social: 'Social',
};

export interface Question {
  id: string;
  category: RiskCategory;
  // Subcategory from Mahjour et al. 2023, Table 5 / Table 12
  subcategory: string;
  prompt: string;
  // Help text shown beneath the input
  help: string;
  // 1 = low risk / strong; 5 = high risk / weak
  type: 'scale_1_to_5' | 'yes_no' | 'text';
}

// Note: this is the v1 framework. We deliberately keep it tight — ~25 questions —
// so users can complete a full assessment in 15 minutes. Will expand in v2.
export const QUESTIONS: Question[] = [
  // --- SITE CHARACTERIZATION (55% weight) ----------------------------------
  {
    id: 'sc_subsurface_data',
    category: 'site_characterization',
    subcategory: 'Insufficient/Sparse Input Data',
    prompt: 'How complete is your subsurface and petrophysical data for the proposed storage formation?',
    help: 'Per Mahjour et al. 2023: sparse subsurface data is the #1 site characterization risk. Look at core data density, well log coverage, and lab measurements.',
    type: 'scale_1_to_5',
  },
  {
    id: 'sc_structural',
    category: 'site_characterization',
    subcategory: 'Reservoir Structural Characteristics',
    prompt: 'Have you fully characterized reservoir structural features and geological discontinuities?',
    help: '3D seismic, fault mapping, formation discontinuities. Critical for understanding plume migration pathways.',
    type: 'scale_1_to_5',
  },
  {
    id: 'sc_caprock',
    category: 'site_characterization',
    subcategory: 'Caprock Integrity',
    prompt: 'How well is the caprock / top-seal integrity characterized?',
    help: 'Insufficient caprock characterization is a primary leakage pathway risk. Need permeability, capillary entry pressure, and lateral continuity data.',
    type: 'scale_1_to_5',
  },
  {
    id: 'sc_legacy_wells',
    category: 'site_characterization',
    subcategory: 'Penetrations & Legacy Wells',
    prompt: 'Have you identified all legacy wells and penetrations within the Area of Review (AoR)?',
    help: 'Per EPA Class VI / Rule 5.203: all penetrations must be identified. Unresolved positional errors in legacy datasets are a documented risk in the literature.',
    type: 'scale_1_to_5',
  },
  {
    id: 'sc_modeling',
    category: 'site_characterization',
    subcategory: 'Modeling Oversimplifications',
    prompt: 'Do your numerical models capture heterogeneity at multiple scales (porosity, permeability variation)?',
    help: 'Upscaling errors due to heterogeneity are a published R&U source. Multiscale modeling is the recommended mitigation.',
    type: 'scale_1_to_5',
  },
  {
    id: 'sc_seismic',
    category: 'site_characterization',
    subcategory: 'Seismic Interpretation Quality',
    prompt: 'Has seismic data been processed with modern velocity model refinement and noise reduction?',
    help: 'Incorrect wave arrival picks and noise on receiver arrays are documented risks. Deep learning–assisted interpretation is the literature recommendation.',
    type: 'scale_1_to_5',
  },
  {
    id: 'sc_baseline_gw',
    category: 'site_characterization',
    subcategory: 'Groundwater Baseline',
    prompt: 'Have pre-injection groundwater baseline parameters (major ions, heavy metals, organic carbon) been established with EPA-method QA/QC?',
    help: 'Per Mahjour et al. 2025 (Barnett Zero study): post-injection baselines achieved statistical power of only 0.31–0.52. A pre-injection baseline is much stronger.',
    type: 'scale_1_to_5',
  },

  // --- OPERATIONAL (16.4% weight) -----------------------------------------
  {
    id: 'op_mit',
    category: 'operational',
    subcategory: 'Mechanical Integrity Testing',
    prompt: 'Is a Mechanical Integrity Testing (MIT) plan in place per regulatory requirements?',
    help: 'Required under EPA Class VI and TX Rule 5.206. MIT detects unauthorized fluid migration.',
    type: 'scale_1_to_5',
  },
  {
    id: 'op_monitoring_wells',
    category: 'operational',
    subcategory: 'Monitoring Network',
    prompt: 'How many dedicated monitoring wells are planned within the AoR, and at what distances from the injection well?',
    help: 'Per Mahjour et al. 2025: 6-well networks at 0.25–2 mi achieved 0.31–0.52 power. Adequate detection generally needs 0.80 power.',
    type: 'text',
  },
  {
    id: 'op_leakage_detection',
    category: 'operational',
    subcategory: 'Leakage Detection',
    prompt: 'What technologies will be used to detect potential CO2 leakage above the storage zone?',
    help: 'Inaccurate leakage rate estimation is a documented risk. Advanced detection (e.g., surface flux, geochemical tracers, time-lapse seismic) is the recommendation.',
    type: 'text',
  },
  {
    id: 'op_workforce',
    category: 'operational',
    subcategory: 'Skilled Labor / Operator Training',
    prompt: 'Is there a documented training program for site operators and inspection personnel?',
    help: 'Worker mistakes and skilled labor shortages are explicit operational R&U in the literature.',
    type: 'scale_1_to_5',
  },
  {
    id: 'op_induced_seismicity',
    category: 'operational',
    subcategory: 'Induced Seismicity',
    prompt: 'Has an induced seismicity risk assessment been completed (fault reactivation potential, pressure-front modeling)?',
    help: 'Subsurface fluid injection is linked to induced seismicity in published studies (Vilarrasa 2019, Verdon 2014).',
    type: 'scale_1_to_5',
  },

  // --- FINANCIAL (12.3% weight) -------------------------------------------
  {
    id: 'fin_capex',
    category: 'financial',
    subcategory: 'Capital Cost Estimate',
    prompt: 'How confident is the CAPEX estimate? (Class 1 AACE = highest confidence, Class 5 = order of magnitude only)',
    help: 'CCS CAPEX overruns are widely documented. Higher AACE classification → lower uncertainty.',
    type: 'scale_1_to_5',
  },
  {
    id: 'fin_45q',
    category: 'financial',
    subcategory: '45Q / Incentive Eligibility',
    prompt: 'Is 45Q tax credit eligibility (or equivalent incentive) confirmed for this project?',
    help: 'US 45Q credits are the primary revenue source for many CCS projects. Eligibility risk = revenue risk.',
    type: 'yes_no',
  },
  {
    id: 'fin_offtake',
    category: 'financial',
    subcategory: 'CO2 Offtake Agreement',
    prompt: 'Is a binding CO2 supply / offtake agreement in place?',
    help: 'Without secured CO2 volumes, project economics are speculative.',
    type: 'yes_no',
  },

  // --- POLITICAL (8.6% weight) --------------------------------------------
  {
    id: 'pol_permit_status',
    category: 'political',
    subcategory: 'Permit Status',
    prompt: 'Where is the project in the EPA Class VI / state permit process? (Pre-application, draft, technical review, public comment, issued)',
    help: 'Permit delays are the most common cause of CCS schedule slippage.',
    type: 'text',
  },
  {
    id: 'pol_jurisdiction',
    category: 'political',
    subcategory: 'Jurisdictional Authority',
    prompt: 'Does the state have primacy for Class VI (e.g., ND, WY, LA, TX in progress)? Or is EPA the lead?',
    help: 'State primacy generally accelerates permitting; non-primacy states route through EPA Region.',
    type: 'text',
  },
  {
    id: 'pol_tribal',
    category: 'political',
    subcategory: 'Tribal / Federal Land',
    prompt: 'Does the project involve tribal lands, federal lands, or transboundary aquifers?',
    help: 'Additional consultation requirements (NEPA, tribal consultation) add 6-18 months of schedule risk.',
    type: 'yes_no',
  },

  // --- SOCIAL (7.5% weight) -----------------------------------------------
  {
    id: 'soc_community',
    category: 'social',
    subcategory: 'Community Engagement',
    prompt: 'Has a community engagement plan been implemented with documented stakeholder meetings?',
    help: 'Public opposition has stopped multiple CCS projects (e.g., Barendrecht NL, Greenville OH).',
    type: 'scale_1_to_5',
  },
  {
    id: 'soc_ej',
    category: 'social',
    subcategory: 'Environmental Justice',
    prompt: 'Has an environmental justice screening (EJScreen, state equivalent) been completed for the project area?',
    help: 'EPA increasingly evaluates EJ impacts during Class VI review.',
    type: 'yes_no',
  },
];

// Get questions filtered by category
export function getQuestionsByCategory(category: RiskCategory): Question[] {
  return QUESTIONS.filter((q) => q.category === category);
}
