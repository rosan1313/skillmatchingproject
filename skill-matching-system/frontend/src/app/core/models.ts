export type ResourceStatus = 'BENCH' | 'ALLOCATED' | 'PARTIALLY_AVAILABLE' | 'UNAVAILABLE';
export type SkillTier = 'PRIMARY' | 'SECONDARY' | 'TERTIARY';
export type ValidationStatus = 'SELF_REPORTED' | 'MANAGER_VALIDATED' | 'ASSESSMENT_VERIFIED';
export type RequirementStatus = 'DRAFT' | 'SUBMITTED' | 'CLOSED';
export type DecisionStatus = 'SHORTLISTED' | 'UNDER_REVIEW' | 'ACCEPTED' | 'REJECTED' | 'DEFERRED' | 'ALLOCATION_CONFIRMED';
export type MatchCategory = 'STRONG_MATCH' | 'POTENTIAL_MATCH' | 'DEVELOPMENT_CANDIDATE' | 'LOW_MATCH';

export interface Skill {
  id?: number;
  name: string;
  category?: string;
  relatedSkills?: string;
  learningResource?: string;
}

export interface EmployeeSkill {
  id: number;
  skillId: number;
  skillName: string;
  tier: SkillTier;
  proficiency: number;
  experienceMonths: number | null;
  validationStatus: ValidationStatus;
  evidence: string | null;
  source: string | null;
  lastUpdated: string | null;
}

export interface Employee {
  id: number;
  employeeCode: string;
  name: string;
  designation: string | null;
  department: string | null;
  location: string | null;
  resourceStatus: ResourceStatus;
  availableFrom: string | null;
  assessmentScore: number | null;
  certifications: string | null;
  projectExperience: string | null;
  skills: EmployeeSkill[];
}

export interface EmployeeRequest {
  employeeCode: string;
  name: string;
  designation?: string;
  department?: string;
  location?: string;
  resourceStatus: ResourceStatus;
  availableFrom?: string | null;
  assessmentScore?: number | null;
  certifications?: string;
  projectExperience?: string;
}

export interface EmployeeSkillRequest {
  skillId: number;
  tier: SkillTier;
  proficiency: number;
  experienceMonths?: number | null;
  validationStatus: ValidationStatus;
  evidence?: string;
  source?: string;
}

export interface RequiredSkill {
  id?: number;
  skillId: number;
  skillName?: string;
  mandatory: boolean;
  minProficiency: number;
  minExperienceMonths?: number | null;
}

export interface Requirement {
  id: number;
  projectCode: string;
  projectName: string;
  description: string | null;
  businessDomain: string | null;
  location: string | null;
  workMode: string | null;
  durationMonths: number | null;
  headcount: number;
  joiningDate: string | null;
  priority: string | null;
  locationMandatory: boolean;
  status: RequirementStatus;
  version: number;
  createdBy: string | null;
  createdAt: string | null;
  skills: RequiredSkill[];
}

export interface RequirementRequest {
  projectCode: string;
  projectName: string;
  description?: string;
  businessDomain?: string;
  location?: string;
  workMode?: string;
  durationMonths?: number | null;
  headcount: number;
  joiningDate?: string | null;
  priority?: string;
  locationMandatory: boolean;
  skills: RequiredSkill[];
}

export interface SkillGap {
  skillName: string;
  gapType: 'MISSING' | 'BELOW_LEVEL';
  mandatory: boolean;
  requiredProficiency: number;
  actualProficiency: number;
  recommendedAction: string;
  validation: string;
}

export interface CandidateMatch {
  employeeId: number;
  employeeCode: string;
  name: string;
  designation: string | null;
  location: string | null;
  resourceStatus: ResourceStatus;
  availableFrom: string | null;
  rank: number | null;
  overallScore: number;
  category: MatchCategory;
  categoryLabel: string;
  mandatoryMet: boolean;
  eligible: boolean;
  futureOption: boolean;
  exclusionReason: string | null;
  criterionScores: Record<string, number>;
  matchingSkills: string[];
  exceedingSkills: string[];
  belowLevelSkills: string[];
  missingMandatory: string[];
  missingPreferred: string[];
  transferableSkills: string[];
  gaps: SkillGap[];
  scoreFactors: string[];
  dataNotes: string[];
  nextSteps: string[];
  explanation: string;
}

export interface MatchRun {
  runId: number;
  requirementId: number;
  projectCode: string;
  projectName: string;
  requirementVersion: number;
  runAt: string;
  runBy: string;
  scoringWeights: Record<string, number>;
  eligibleCandidates: CandidateMatch[];
  futureAvailability: CandidateMatch[];
  excludedCandidates: CandidateMatch[];
}

export interface Decision {
  id: number;
  requirementId: number;
  projectCode: string;
  projectName: string;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  matchingRunId: number | null;
  status: DecisionStatus;
  reason: string | null;
  comments: string | null;
  decidedBy: string;
  decidedAt: string;
  deployed: boolean | null;
  feedbackRating: number | null;
  feedbackComments: string | null;
}

export interface DecisionRequest {
  requirementId: number;
  employeeId: number;
  matchingRunId?: number | null;
  status: DecisionStatus;
  reason?: string;
  comments?: string;
}

export interface DashboardSummary {
  totalEmployees: number;
  benchResources: number;
  allocatedResources: number;
  partiallyAvailableResources: number;
  unavailableResources: number;
  draftRequirements: number;
  activeRequirements: number;
  closedRequirements: number;
  awaitingReview: number;
  confirmedAllocations: number;
  lastMatchingRun: string | null;
  mostRequestedSkills: { name: string; count: number }[];
}

export interface AuditEntry {
  id: number;
  performedBy: string;
  action: string;
  entityType: string;
  entityId: number | null;
  details: string | null;
  timestamp: string;
}

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  details: string[];
}
