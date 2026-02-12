/**
 * Extract topic ID from user input (e.g. chat message or concept string).
 * Used by the tutor controller and by the generatePracticeQuestion tool.
 */
export function extractTopicIdFromInput(userInput: string): string | null {
  const lowerInput = userInput.toLowerCase();

  if (lowerInput.includes('quadratic') || lowerInput.includes('x²') || lowerInput.includes('x^2')) {
    return 'quadratic-equations';
  }
  if (lowerInput.includes('linear') || lowerInput.includes('slope')) {
    return 'linear-equations';
  }
  if (lowerInput.includes('algebra')) {
    return 'linear-equations';
  }
  if (
    lowerInput.includes('geometry') ||
    lowerInput.includes('area') ||
    lowerInput.includes('volume') ||
    lowerInput.includes('angle') ||
    lowerInput.includes('triangle')
  ) {
    return 'geometry-basics';
  }
  if (lowerInput.includes('trigonometry') || lowerInput.includes('sin') || lowerInput.includes('cos')) {
    return 'trigonometry-basic';
  }
  if (lowerInput.includes('polynomial') || lowerInput.includes('factoring')) {
    return 'polynomials-basic';
  }
  if (lowerInput.includes('exponent') || lowerInput.includes('logarithm')) {
    return 'exponents';
  }
  if (lowerInput.includes('systems') || lowerInput.includes('system of')) {
    return 'systems';
  }

  if (lowerInput.includes('force') || lowerInput.includes('newton')) {
    if (lowerInput.includes('first law') || lowerInput.includes('inertia')) return 'newton-first-law';
    if (lowerInput.includes('second law') || lowerInput.includes('f=ma')) return 'newton-second-law';
    if (lowerInput.includes('third law') || lowerInput.includes('action-reaction')) return 'newton-third-law';
    return 'forces-basic';
  }
  if (lowerInput.includes('motion') || lowerInput.includes('velocity') || lowerInput.includes('acceleration')) {
    if (lowerInput.includes('circular') || lowerInput.includes('centripetal')) return 'circular-motion';
    if (lowerInput.includes('rotational') || lowerInput.includes('torque')) return 'rotational-motion';
    if (lowerInput.includes('free fall') || lowerInput.includes('projectile')) return 'free-fall';
    if (lowerInput.includes('kinematics') || lowerInput.includes('2d')) return 'kinematics-advanced';
    return 'kinematics';
  }
  if (lowerInput.includes('energy')) {
    if (lowerInput.includes('kinetic')) return 'kinetic-energy';
    if (lowerInput.includes('potential')) return 'potential-energy';
    if (lowerInput.includes('conservation')) return 'energy-conservation';
    return 'energy-basics';
  }
  if (lowerInput.includes('work')) return 'work';
  if (lowerInput.includes('power')) return 'power';
  if (lowerInput.includes('momentum')) {
    if (lowerInput.includes('angular')) return 'angular-momentum';
    if (lowerInput.includes('conservation')) return 'momentum-conservation';
    return 'momentum';
  }
  if (lowerInput.includes('collision')) return 'collisions';
  if (lowerInput.includes('wave')) {
    if (lowerInput.includes('sound')) return 'waves-sound';
    if (lowerInput.includes('interference') || lowerInput.includes('standing')) return 'wave-interference';
    if (lowerInput.includes('electromagnetic')) return 'electromagnetic-waves';
    return 'waves-basic';
  }
  if (lowerInput.includes('electric') || lowerInput.includes('current') || lowerInput.includes('circuit')) {
    if (lowerInput.includes('field') || lowerInput.includes('potential')) return 'electric-field';
    if (lowerInput.includes('series') || lowerInput.includes('parallel')) return 'circuits-series-parallel';
    if (lowerInput.includes('ohm') || lowerInput.includes('resistance')) return 'ohms-law';
    return 'electricity-basic';
  }
  if (lowerInput.includes('magnet')) {
    if (lowerInput.includes('induction')) return 'electromagnetic-induction';
    return 'magnetism';
  }
  if (lowerInput.includes('thermodynamic') || lowerInput.includes('heat engine')) return 'thermodynamics';
  if (lowerInput.includes('optics') || lowerInput.includes('lens') || lowerInput.includes('mirror')) {
    if (lowerInput.includes('geometric')) return 'optics-geometric';
    if (lowerInput.includes('wave') || lowerInput.includes('interference')) return 'optics-wave';
    return 'optics-geometric';
  }
  if (lowerInput.includes('gravitation') || lowerInput.includes('gravity')) return 'universal-gravitation';
  if (lowerInput.includes('oscillation') || lowerInput.includes('harmonic')) return 'oscillations';
  if (lowerInput.includes('quantum') || lowerInput.includes('photon')) return 'quantum-basics';

  return null;
}
