import { Topic } from "./types";
  
  export const mathCurriculum: Topic[] = [
    // 8th Grade Topics (Foundation/Remediation)
    {
      id: "integers",
      label: "Integers and Number Line",
      gradeLevel: 8,
      prerequisites: [],
      masteryThreshold: 0.7,
    },
    {
      id: "fractions",
      label: "Fractions and Mixed Numbers",
      gradeLevel: 8,
      prerequisites: ["integers"],
      masteryThreshold: 0.7,
    },
    {
      id: "decimals",
      label: "Decimals and Percentages",
      gradeLevel: 8,
      prerequisites: ["fractions"],
      masteryThreshold: 0.7,
    },
    {
      id: "exponents-basic",
      label: "Basic Exponents and Powers",
      gradeLevel: 8,
      prerequisites: ["fractions"],
      masteryThreshold: 0.7,
    },
    {
      id: "square-roots",
      label: "Square Roots and Perfect Squares",
      gradeLevel: 8,
      prerequisites: ["exponents-basic"],
      masteryThreshold: 0.7,
    },
    {
      id: "linear-equations-basic",
      label: "Solving Linear Equations (One Variable)",
      gradeLevel: 8,
      prerequisites: ["fractions"],
      masteryThreshold: 0.75,
    },
    {
      id: "inequalities-basic",
      label: "Basic Inequalities",
      gradeLevel: 8,
      prerequisites: ["linear-equations-basic"],
      masteryThreshold: 0.7,
    },
    {
      id: "ratios-proportions",
      label: "Ratios, Proportions, and Unit Rates",
      gradeLevel: 8,
      prerequisites: ["fractions"],
      masteryThreshold: 0.7,
    },
    {
      id: "geometry-basics",
      label: "Basic Geometry (Area, Perimeter, Volume)",
      gradeLevel: 8,
      prerequisites: [],
      masteryThreshold: 0.7,
    },
    {
      id: "coordinate-plane",
      label: "Coordinate Plane and Graphing",
      gradeLevel: 8,
      prerequisites: ["integers"],
      masteryThreshold: 0.7,
    },
    
    // 9th Grade Topics (Standard)
    {
      id: "linear-equations",
      label: "Linear Equations and Functions",
      gradeLevel: 9,
      prerequisites: ["linear-equations-basic", "coordinate-plane"],
      masteryThreshold: 0.75,
    },
    {
      id: "systems",
      label: "Systems of Linear Equations",
      gradeLevel: 9,
      prerequisites: ["linear-equations"],
      masteryThreshold: 0.75,
    },
    {
      id: "inequalities",
      label: "Linear Inequalities and Systems",
      gradeLevel: 9,
      prerequisites: ["inequalities-basic", "systems"],
      masteryThreshold: 0.75,
    },
    {
      id: "exponents",
      label: "Exponents and Exponential Functions",
      gradeLevel: 9,
      prerequisites: ["exponents-basic"],
      masteryThreshold: 0.75,
    },
    {
      id: "polynomials-basic",
      label: "Introduction to Polynomials",
      gradeLevel: 9,
      prerequisites: ["exponents"],
      masteryThreshold: 0.75,
    },
    {
      id: "factoring-basic",
      label: "Factoring (GCF, Difference of Squares)",
      gradeLevel: 9,
      prerequisites: ["polynomials-basic"],
      masteryThreshold: 0.75,
    },
    {
      id: "quadratic-equations",
      label: "Quadratic Equations and Functions",
      gradeLevel: 9,
      prerequisites: ["factoring-basic"],
      masteryThreshold: 0.75,
    },
    {
      id: "radicals",
      label: "Radicals and Rational Exponents",
      gradeLevel: 9,
      prerequisites: ["square-roots", "exponents"],
      masteryThreshold: 0.75,
    },
    {
      id: "data-analysis",
      label: "Data Analysis and Statistics",
      gradeLevel: 9,
      prerequisites: [],
      masteryThreshold: 0.7,
    },
    {
      id: "probability-basic",
      label: "Basic Probability",
      gradeLevel: 9,
      prerequisites: ["fractions"],
      masteryThreshold: 0.7,
    },
    
    // 10th Grade Topics (Standard/Advanced)
    {
      id: "factoring-advanced",
      label: "Advanced Factoring (Trinomials, Perfect Squares)",
      gradeLevel: 10,
      prerequisites: ["factoring-basic"],
      masteryThreshold: 0.75,
    },
    {
      id: "quadratic-functions",
      label: "Quadratic Functions and Graphs",
      gradeLevel: 10,
      prerequisites: ["quadratic-equations"],
      masteryThreshold: 0.75,
    },
    {
      id: "quadratic-formula",
      label: "Quadratic Formula and Discriminant",
      gradeLevel: 10,
      prerequisites: ["quadratic-equations"],
      masteryThreshold: 0.75,
    },
    {
      id: "polynomials-advanced",
      label: "Polynomial Operations and Division",
      gradeLevel: 10,
      prerequisites: ["polynomials-basic"],
      masteryThreshold: 0.75,
    },
    {
      id: "rational-expressions",
      label: "Rational Expressions and Equations",
      gradeLevel: 10,
      prerequisites: ["polynomials-advanced", "fractions"],
      masteryThreshold: 0.75,
    },
    {
      id: "radical-equations",
      label: "Radical Equations and Functions",
      gradeLevel: 10,
      prerequisites: ["radicals"],
      masteryThreshold: 0.75,
    },
    {
      id: "absolute-value",
      label: "Absolute Value Equations and Inequalities",
      gradeLevel: 10,
      prerequisites: ["linear-equations"],
      masteryThreshold: 0.75,
    },
    {
      id: "geometry-advanced",
      label: "Advanced Geometry (Triangles, Circles, Transformations)",
      gradeLevel: 10,
      prerequisites: ["geometry-basics"],
      masteryThreshold: 0.75,
    },
    {
      id: "trigonometry-basic",
      label: "Introduction to Trigonometry (Right Triangles)",
      gradeLevel: 10,
      prerequisites: ["geometry-advanced"],
      masteryThreshold: 0.75,
    },
    {
      id: "sequences-series",
      label: "Sequences and Series",
      gradeLevel: 10,
      prerequisites: ["linear-equations"],
      masteryThreshold: 0.75,
    },
    
    // 11th Grade Topics (Advanced/Challenge)
    {
      id: "trigonometry-advanced",
      label: "Advanced Trigonometry (Unit Circle, Identities)",
      gradeLevel: 11,
      prerequisites: ["trigonometry-basic"],
      masteryThreshold: 0.8,
    },
    {
      id: "logarithms",
      label: "Logarithms and Logarithmic Functions",
      gradeLevel: 11,
      prerequisites: ["exponents"],
      masteryThreshold: 0.8,
    },
    {
      id: "exponential-log",
      label: "Exponential and Logarithmic Equations",
      gradeLevel: 11,
      prerequisites: ["logarithms", "exponents"],
      masteryThreshold: 0.8,
    },
    {
      id: "functions-advanced",
      label: "Advanced Functions (Composition, Inverse)",
      gradeLevel: 11,
      prerequisites: ["linear-equations", "quadratic-functions"],
      masteryThreshold: 0.8,
    },
    {
      id: "polynomial-functions",
      label: "Polynomial Functions and Graphs",
      gradeLevel: 11,
      prerequisites: ["polynomials-advanced"],
      masteryThreshold: 0.8,
    },
    {
      id: "rational-functions",
      label: "Rational Functions and Asymptotes",
      gradeLevel: 11,
      prerequisites: ["rational-expressions"],
      masteryThreshold: 0.8,
    },
    {
      id: "conic-sections",
      label: "Conic Sections (Circles, Parabolas, Ellipses)",
      gradeLevel: 11,
      prerequisites: ["quadratic-functions"],
      masteryThreshold: 0.8,
    },
    {
      id: "matrices",
      label: "Matrices and Matrix Operations",
      gradeLevel: 11,
      prerequisites: ["systems"],
      masteryThreshold: 0.75,
    },
    {
      id: "vectors",
      label: "Vectors and Vector Operations",
      gradeLevel: 11,
      prerequisites: ["geometry-advanced"],
      masteryThreshold: 0.75,
    },
    {
      id: "probability-advanced",
      label: "Advanced Probability and Counting",
      gradeLevel: 11,
      prerequisites: ["probability-basic"],
      masteryThreshold: 0.75,
    },
    {
      id: "statistics-advanced",
      label: "Advanced Statistics (Normal Distribution, Sampling)",
      gradeLevel: 11,
      prerequisites: ["data-analysis"],
      masteryThreshold: 0.75,
    },
  ];

  // Helper functions to get topics by grade level
  export function getTopicsByGrade(grade: 8 | 9 | 10 | 11): Topic[] {
    return mathCurriculum.filter(topic => topic.gradeLevel === grade);
  }

  export function getTopicsUpToGrade(grade: 8 | 9 | 10 | 11): Topic[] {
    return mathCurriculum.filter(topic => topic.gradeLevel <= grade);
  }

  export function getTopicById(id: string): Topic | undefined {
    return mathCurriculum.find(topic => topic.id === id);
  }

  export function isTopicAppropriateForGrade(topicId: string, grade: 8 | 9 | 10 | 11): boolean {
    const topic = getTopicById(topicId);
    if (!topic) return false;
    // Allow topics up to one grade level above for challenge, or any grade below for remediation
    return topic.gradeLevel <= grade + 1;
  }
  