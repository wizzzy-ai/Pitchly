export function authorizeSimulation(scenario) {
  if (!['SUCCESS', 'FAIL', 'CANCEL', 'TIMEOUT'].includes(scenario)) {
    const error = new Error('Invalid payment simulation scenario');
    error.statusCode = 400;
    throw error;
  }
  return scenario;
}
