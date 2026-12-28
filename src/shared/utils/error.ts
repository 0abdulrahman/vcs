export class AuthenticationError extends Error {
  statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'AuthenticationError';
    this.statusCode = statusCode;
  }

  getStatusCode() {
    return this.statusCode;
  }
}

export class SafeError extends Error {
  statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'SafeError';
    this.statusCode = statusCode;
  }

  getErrorMessage() {
    return this.message;
  }
}

export class CriticalError extends Error {
  statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = 'CriticalError';
    this.statusCode = statusCode;
  }

  getErrorMessage() {
    console.error(this.message);

    return 'Something went wrong';
  }
}

throw new SafeError('Something went wrong', 500).getErrorMessage();
throw new CriticalError('Critical message', 500).getErrorMessage();
