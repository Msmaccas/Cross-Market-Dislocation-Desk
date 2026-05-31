import { AgentArtifact, AnomalyClassification } from '@dislocation/core';

/**
 * Evaluate the combined evidence from other agents and assign an anomaly
 * classification. This sceptic agent is responsible for conservatively
 * integrating signals, downgrading confidence when microstructure or staleness
 * issues are present.
 */
export function sceptic(
  linkageArtifact: AgentArtifact,
  marketArtifact: { microstructureFlag: boolean; artifact: AgentArtifact },
  stalenessArtifact: { staleFlag: boolean; artifact: AgentArtifact },
  relativeAnalysis: { severity: number; metric: number; threshold: number; artifact: AgentArtifact }
): { classification: AnomalyClassification; confidence: number; comments: string[]; } {
  let classification: AnomalyClassification = 'REAL';
  const comments: string[] = [];
  // Determine classification based on flags.
  if (stalenessArtifact.staleFlag) {
    classification = 'INCOMPARABLE';
    comments.push('Staleness flagged by time‑zone analyst; instruments are not comparable.');
  } else if (marketArtifact.microstructureFlag) {
    classification = 'MICROSTRUCTURE';
    comments.push('Microstructure asymmetry flagged; deviation may not reflect true value.');
  } else if (relativeAnalysis.severity > 1) {
    classification = 'REAL';
    comments.push('Severity exceeds threshold; deviation likely represents a real dislocation.');
  } else {
    classification = 'REAL';
    comments.push('Severity below threshold; deviation is within normal range.');
  }
  // Combine confidences (simple multiplication) to produce final confidence.
  const confs = [linkageArtifact.confidence, marketArtifact.artifact.confidence, stalenessArtifact.artifact.confidence, relativeAnalysis.artifact.confidence];
  const confidence = confs.reduce((acc, c) => acc * c, 1);
  return { classification, confidence, comments };
}
