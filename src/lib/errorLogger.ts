export type ErrorLogDetails = {
  scenarioId?: string;
  nodeId?: string;
  errorType: string;
  errorMessage: string;
};

export function structuredError(details: ErrorLogDetails): void {
  console.error(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      scenarioId: details.scenarioId ?? 'N/A',
      nodeId: details.nodeId ?? 'N/A',
      errorType: details.errorType,
      errorMessage: details.errorMessage,
    })
  );
}
