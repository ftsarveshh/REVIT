/**
 * Safe Math Expression Evaluator
 * Evaluates mathematical expressions without using eval() or Function()
 * Only supports numbers and basic operators: +, -, *, /, %
 */

const ALLOWED_OPERATORS = ['+', '-', '*', '/', '%'];
const OPERATOR_PRECEDENCE: Record<string, number> = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2,
  '%': 2,
};

interface Token {
  type: 'number' | 'operator' | 'paren';
  value: string;
}

/**
 * Tokenize a mathematical expression
 */
function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let current = '';

  for (let i = 0; i < expression.length; i++) {
    const char = expression[i];

    if (char === ' ') {
      continue; // Skip whitespace
    }

    if (char === '(' || char === ')') {
      if (current) {
        tokens.push({ type: 'number', value: current });
        current = '';
      }
      tokens.push({ type: 'paren', value: char });
    } else if (ALLOWED_OPERATORS.includes(char)) {
      if (current) {
        tokens.push({ type: 'number', value: current });
        current = '';
      }
      tokens.push({ type: 'operator', value: char });
    } else if (/[\d.]/.test(char)) {
      current += char;
    } else {
      throw new Error(`Invalid character in expression: ${char}`);
    }
  }

  if (current) {
    tokens.push({ type: 'number', value: current });
  }

  return tokens;
}

/**
 * Validate and parse a number token
 */
function parseNumber(value: string): number {
  const num = parseFloat(value);

  if (isNaN(num)) {
    throw new Error(`Invalid number: ${value}`);
  }

  if (!isFinite(num)) {
    throw new Error(`Number is not finite: ${value}`);
  }

  return num;
}

/**
 * Evaluate an infix expression using the Shunting Yard algorithm + evaluation
 */
function evaluatePostfix(tokens: Token[]): number {
  const outputQueue: (number | string)[] = [];
  const operatorStack: string[] = [];

  // Convert infix to postfix using Shunting Yard algorithm
  for (const token of tokens) {
    if (token.type === 'number') {
      outputQueue.push(parseNumber(token.value));
    } else if (token.type === 'operator') {
      while (
        operatorStack.length > 0 &&
        operatorStack[operatorStack.length - 1] !== '(' &&
        OPERATOR_PRECEDENCE[operatorStack[operatorStack.length - 1]] >=
          OPERATOR_PRECEDENCE[token.value]
      ) {
        outputQueue.push(operatorStack.pop()!);
      }
      operatorStack.push(token.value);
    } else if (token.type === 'paren') {
      if (token.value === '(') {
        operatorStack.push(token.value);
      } else {
        while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1] !== '(') {
          outputQueue.push(operatorStack.pop()!);
        }
        if (operatorStack.pop() !== '(') {
          throw new Error('Mismatched parentheses');
        }
      }
    }
  }

  while (operatorStack.length > 0) {
    const op = operatorStack.pop()!;
    if (op === '(' || op === ')') {
      throw new Error('Mismatched parentheses');
    }
    outputQueue.push(op);
  }

  // Evaluate postfix expression
  const stack: number[] = [];

  for (const item of outputQueue) {
    if (typeof item === 'number') {
      stack.push(item);
    } else {
      if (stack.length < 2) {
        throw new Error('Invalid expression');
      }
      const b = stack.pop()!;
      const a = stack.pop()!;

      switch (item) {
        case '+':
          stack.push(a + b);
          break;
        case '-':
          stack.push(a - b);
          break;
        case '*':
          stack.push(a * b);
          break;
        case '/':
          if (b === 0) {
            throw new Error('Division by zero');
          }
          stack.push(a / b);
          break;
        case '%':
          if (b === 0) {
            throw new Error('Modulo by zero');
          }
          stack.push(a % b);
          break;
        default:
          throw new Error(`Unknown operator: ${item}`);
      }
    }
  }

  if (stack.length !== 1) {
    throw new Error('Invalid expression');
  }

  const result = stack[0];

  if (!isFinite(result)) {
    throw new Error('Result is not finite');
  }

  return result;
}

/**
 * Safely evaluate a mathematical expression
 * @param expression The mathematical expression to evaluate
 * @returns The result of the evaluation
 * @throws Error if the expression is invalid
 */
export function safeEvaluateMath(expression: string): number {
  if (!expression || typeof expression !== 'string') {
    throw new Error('Invalid expression');
  }

  const trimmed = expression.trim();

  if (trimmed.length === 0) {
    throw new Error('Empty expression');
  }

  try {
    const tokens = tokenize(trimmed);

    if (tokens.length === 0) {
      throw new Error('No tokens found');
    }

    const result = evaluatePostfix(tokens);

    // Additional safety check
    if (Math.abs(result) > 1e15) {
      throw new Error('Result exceeds maximum allowed value');
    }

    return result;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Math evaluation error: ${error.message}`);
    }
    throw new Error('Unknown math evaluation error');
  }
}
