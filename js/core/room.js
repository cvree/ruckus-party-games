export const size = n => n < 4 ? .85 : n <= 8 ? 1 : Math.min(1.3, 1 + (n - 8) * .07);
