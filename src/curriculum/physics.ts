import { Topic } from "./types";

export const physicsCurriculum: Topic[] = [
  // 8th Grade Topics (Foundation/Remediation)
  {
    id: "motion-basics",
    label: "Basic Motion and Position",
    gradeLevel: 8,
    prerequisites: [],
    masteryThreshold: 0.7,
  },
  {
    id: "speed-velocity",
    label: "Speed and Velocity",
    gradeLevel: 8,
    prerequisites: ["motion-basics"],
    masteryThreshold: 0.7,
  },
  {
    id: "acceleration-basic",
    label: "Introduction to Acceleration",
    gradeLevel: 8,
    prerequisites: ["speed-velocity"],
    masteryThreshold: 0.7,
  },
  {
    id: "forces-basic",
    label: "Introduction to Forces",
    gradeLevel: 8,
    prerequisites: [],
    masteryThreshold: 0.7,
  },
  {
    id: "newton-first-law",
    label: "Newton's First Law (Inertia)",
    gradeLevel: 8,
    prerequisites: ["forces-basic"],
    masteryThreshold: 0.7,
  },
  {
    id: "energy-basics",
    label: "Introduction to Energy",
    gradeLevel: 8,
    prerequisites: [],
    masteryThreshold: 0.7,
  },
  {
    id: "kinetic-energy",
    label: "Kinetic Energy",
    gradeLevel: 8,
    prerequisites: ["energy-basics", "speed-velocity"],
    masteryThreshold: 0.7,
  },
  {
    id: "potential-energy",
    label: "Potential Energy (Gravitational)",
    gradeLevel: 8,
    prerequisites: ["energy-basics"],
    masteryThreshold: 0.7,
  },
  {
    id: "simple-machines",
    label: "Simple Machines (Levers, Pulleys, Inclined Planes)",
    gradeLevel: 8,
    prerequisites: ["forces-basic"],
    masteryThreshold: 0.7,
  },
  {
    id: "properties-matter",
    label: "Properties of Matter (Mass, Volume, Density)",
    gradeLevel: 8,
    prerequisites: [],
    masteryThreshold: 0.7,
  },
  {
    id: "heat-temperature",
    label: "Heat and Temperature",
    gradeLevel: 8,
    prerequisites: ["properties-matter"],
    masteryThreshold: 0.7,
  },
  {
    id: "states-matter",
    label: "States of Matter and Phase Changes",
    gradeLevel: 8,
    prerequisites: ["heat-temperature"],
    masteryThreshold: 0.7,
  },

  // 9th Grade Topics (Standard)
  {
    id: "kinematics",
    label: "Kinematics (Motion with Equations)",
    gradeLevel: 9,
    prerequisites: ["acceleration-basic", "speed-velocity"],
    masteryThreshold: 0.75,
  },
  {
    id: "free-fall",
    label: "Free Fall and Projectile Motion",
    gradeLevel: 9,
    prerequisites: ["kinematics"],
    masteryThreshold: 0.75,
  },
  {
    id: "newton-second-law",
    label: "Newton's Second Law (F=ma)",
    gradeLevel: 9,
    prerequisites: ["newton-first-law", "acceleration-basic"],
    masteryThreshold: 0.75,
  },
  {
    id: "newton-third-law",
    label: "Newton's Third Law (Action-Reaction)",
    gradeLevel: 9,
    prerequisites: ["newton-second-law"],
    masteryThreshold: 0.75,
  },
  {
    id: "friction",
    label: "Friction and Normal Force",
    gradeLevel: 9,
    prerequisites: ["newton-second-law"],
    masteryThreshold: 0.75,
  },
  {
    id: "work",
    label: "Work and Mechanical Advantage",
    gradeLevel: 9,
    prerequisites: ["forces-basic", "simple-machines"],
    masteryThreshold: 0.75,
  },
  {
    id: "energy-conservation",
    label: "Conservation of Energy",
    gradeLevel: 9,
    prerequisites: ["kinetic-energy", "potential-energy"],
    masteryThreshold: 0.75,
  },
  {
    id: "power",
    label: "Power and Energy Transfer",
    gradeLevel: 9,
    prerequisites: ["work", "energy-conservation"],
    masteryThreshold: 0.75,
  },
  {
    id: "momentum",
    label: "Momentum and Impulse",
    gradeLevel: 9,
    prerequisites: ["newton-second-law"],
    masteryThreshold: 0.75,
  },
  {
    id: "collisions",
    label: "Collisions (Elastic and Inelastic)",
    gradeLevel: 9,
    prerequisites: ["momentum", "energy-conservation"],
    masteryThreshold: 0.75,
  },
  {
    id: "waves-basic",
    label: "Introduction to Waves",
    gradeLevel: 9,
    prerequisites: [],
    masteryThreshold: 0.7,
  },
  {
    id: "wave-properties",
    label: "Wave Properties (Frequency, Wavelength, Amplitude)",
    gradeLevel: 9,
    prerequisites: ["waves-basic"],
    masteryThreshold: 0.7,
  },
  {
    id: "electricity-basic",
    label: "Introduction to Electricity",
    gradeLevel: 9,
    prerequisites: [],
    masteryThreshold: 0.7,
  },
  {
    id: "electric-charge",
    label: "Electric Charge and Static Electricity",
    gradeLevel: 9,
    prerequisites: ["electricity-basic"],
    masteryThreshold: 0.7,
  },

  // 10th Grade Topics (Standard/Advanced)
  {
    id: "kinematics-advanced",
    label: "Advanced Kinematics (2D Motion, Vectors)",
    gradeLevel: 10,
    prerequisites: ["kinematics", "free-fall"],
    masteryThreshold: 0.75,
  },
  {
    id: "circular-motion",
    label: "Circular Motion and Centripetal Force",
    gradeLevel: 10,
    prerequisites: ["kinematics-advanced", "newton-second-law"],
    masteryThreshold: 0.75,
  },
  {
    id: "universal-gravitation",
    label: "Universal Gravitation",
    gradeLevel: 10,
    prerequisites: ["newton-second-law", "circular-motion"],
    masteryThreshold: 0.75,
  },
  {
    id: "forces-advanced",
    label: "Advanced Forces (Tension, Springs, Inclined Planes)",
    gradeLevel: 10,
    prerequisites: ["friction", "newton-second-law"],
    masteryThreshold: 0.75,
  },
  {
    id: "energy-work-advanced",
    label: "Advanced Work and Energy",
    gradeLevel: 10,
    prerequisites: ["work", "energy-conservation"],
    masteryThreshold: 0.75,
  },
  {
    id: "momentum-conservation",
    label: "Conservation of Momentum",
    gradeLevel: 10,
    prerequisites: ["momentum", "collisions"],
    masteryThreshold: 0.75,
  },
  {
    id: "thermodynamics",
    label: "Thermodynamics (Laws, Heat Engines)",
    gradeLevel: 10,
    prerequisites: ["heat-temperature", "energy-conservation"],
    masteryThreshold: 0.75,
  },
  {
    id: "waves-sound",
    label: "Sound Waves and Acoustics",
    gradeLevel: 10,
    prerequisites: ["wave-properties"],
    masteryThreshold: 0.75,
  },
  {
    id: "wave-behavior",
    label: "Wave Behavior (Reflection, Refraction, Diffraction)",
    gradeLevel: 10,
    prerequisites: ["wave-properties"],
    masteryThreshold: 0.75,
  },
  {
    id: "electric-field",
    label: "Electric Fields and Potential",
    gradeLevel: 10,
    prerequisites: ["electric-charge"],
    masteryThreshold: 0.75,
  },
  {
    id: "electric-current",
    label: "Electric Current and Circuits",
    gradeLevel: 10,
    prerequisites: ["electric-field"],
    masteryThreshold: 0.75,
  },
  {
    id: "circuits-series-parallel",
    label: "Series and Parallel Circuits",
    gradeLevel: 10,
    prerequisites: ["electric-current"],
    masteryThreshold: 0.75,
  },
  {
    id: "ohms-law",
    label: "Ohm's Law and Resistance",
    gradeLevel: 10,
    prerequisites: ["electric-current"],
    masteryThreshold: 0.75,
  },
  {
    id: "magnetism",
    label: "Magnetism and Magnetic Fields",
    gradeLevel: 10,
    prerequisites: ["electric-field"],
    masteryThreshold: 0.75,
  },
  {
    id: "electromagnetic-induction",
    label: "Electromagnetic Induction",
    gradeLevel: 10,
    prerequisites: ["magnetism", "electric-current"],
    masteryThreshold: 0.75,
  },

  // 11th Grade Topics (Advanced/Challenge)
  {
    id: "rotational-motion",
    label: "Rotational Motion and Torque",
    gradeLevel: 11,
    prerequisites: ["circular-motion", "forces-advanced"],
    masteryThreshold: 0.8,
  },
  {
    id: "angular-momentum",
    label: "Angular Momentum and Conservation",
    gradeLevel: 11,
    prerequisites: ["rotational-motion", "momentum-conservation"],
    masteryThreshold: 0.8,
  },
  {
    id: "oscillations",
    label: "Oscillations and Simple Harmonic Motion",
    gradeLevel: 11,
    prerequisites: ["circular-motion", "waves-basic"],
    masteryThreshold: 0.8,
  },
  {
    id: "pendulum-spring",
    label: "Pendulums and Spring Systems",
    gradeLevel: 11,
    prerequisites: ["oscillations"],
    masteryThreshold: 0.8,
  },
  {
    id: "wave-interference",
    label: "Wave Interference and Standing Waves",
    gradeLevel: 11,
    prerequisites: ["wave-behavior", "waves-sound"],
    masteryThreshold: 0.8,
  },
  {
    id: "doppler-effect",
    label: "Doppler Effect and Wave Phenomena",
    gradeLevel: 11,
    prerequisites: ["waves-sound", "wave-interference"],
    masteryThreshold: 0.8,
  },
  {
    id: "optics-geometric",
    label: "Geometric Optics (Reflection, Refraction, Lenses)",
    gradeLevel: 11,
    prerequisites: ["wave-behavior"],
    masteryThreshold: 0.8,
  },
  {
    id: "optics-wave",
    label: "Wave Optics (Interference, Diffraction)",
    gradeLevel: 11,
    prerequisites: ["optics-geometric", "wave-interference"],
    masteryThreshold: 0.8,
  },
  {
    id: "circuits-advanced",
    label: "Advanced Circuits (RC, RL, AC Circuits)",
    gradeLevel: 11,
    prerequisites: ["circuits-series-parallel", "ohms-law"],
    masteryThreshold: 0.8,
  },
  {
    id: "electromagnetic-waves",
    label: "Electromagnetic Waves and Spectrum",
    gradeLevel: 11,
    prerequisites: ["electromagnetic-induction", "wave-properties"],
    masteryThreshold: 0.8,
  },
  {
    id: "modern-physics-basics",
    label: "Introduction to Modern Physics",
    gradeLevel: 11,
    prerequisites: ["electromagnetic-waves"],
    masteryThreshold: 0.75,
  },
  {
    id: "quantum-basics",
    label: "Quantum Mechanics Basics (Photons, Energy Levels)",
    gradeLevel: 11,
    prerequisites: ["modern-physics-basics"],
    masteryThreshold: 0.75,
  },
  {
    id: "atomic-structure",
    label: "Atomic Structure and Models",
    gradeLevel: 11,
    prerequisites: ["quantum-basics"],
    masteryThreshold: 0.75,
  },
  {
    id: "nuclear-physics",
    label: "Nuclear Physics (Radioactivity, Decay)",
    gradeLevel: 11,
    prerequisites: ["atomic-structure"],
    masteryThreshold: 0.75,
  },
];

// Helper functions to get topics by grade level
export function getTopicsByGrade(grade: 8 | 9 | 10 | 11): Topic[] {
  return physicsCurriculum.filter(topic => topic.gradeLevel === grade);
}

export function getTopicsUpToGrade(grade: 8 | 9 | 10 | 11): Topic[] {
  return physicsCurriculum.filter(topic => topic.gradeLevel <= grade);
}

export function getTopicById(id: string): Topic | undefined {
  return physicsCurriculum.find(topic => topic.id === id);
}

export function isTopicAppropriateForGrade(topicId: string, grade: 8 | 9 | 10 | 11): boolean {
  const topic = getTopicById(topicId);
  if (!topic) return false;
  // Allow topics up to one grade level above for challenge, or any grade below for remediation
  return topic.gradeLevel <= grade + 1;
}
