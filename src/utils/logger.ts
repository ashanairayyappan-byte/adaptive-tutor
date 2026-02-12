interface LogEntry {
  agent: string;
  action: string;
  input?: unknown;
  output?: unknown;
  timestamp?: string;
}

/**
 * Logger utility for tracking agent actions, inputs, and outputs
 */
export class Logger {
  /**
   * Log an agent action with input and output
   * @param agent - The name of the agent performing the action
   * @param action - The action being performed (e.g., "generate", "execute", "solve")
   * @param input - The input data for the action
   * @param output - The output/result of the action
   */
  static log(agent: string, action: string, input?: unknown, output?: unknown): void {
    const entry: LogEntry = {
      agent,
      action,
      input,
      output,
      timestamp: new Date().toISOString(),
    };

    console.log(JSON.stringify(entry, null, 2));
  }

  /**
   * Log only the agent and action (without input/output)
   * @param agent - The name of the agent
   * @param action - The action being performed
   */
  static logAction(agent: string, action: string): void {
    Logger.log(agent, action);
  }

  /**
   * Log agent action with input only
   * @param agent - The name of the agent
   * @param action - The action being performed
   * @param input - The input data
   */
  static logInput(agent: string, action: string, input: unknown): void {
    Logger.log(agent, action, input);
  }

  /**
   * Log agent action with output only
   * @param agent - The name of the agent
   * @param action - The action being performed
   * @param output - The output/result
   */
  static logOutput(agent: string, action: string, output: unknown): void {
    Logger.log(agent, action, undefined, output);
  }
}

/**
 * Convenience function for logging agent actions
 * @param agent - The name of the agent
 * @param action - The action being performed
 * @param input - Optional input data
 * @param output - Optional output data
 */
export function logAgentAction(
  agent: string,
  action: string,
  input?: unknown,
  output?: unknown
): void {
  Logger.log(agent, action, input, output);
}
