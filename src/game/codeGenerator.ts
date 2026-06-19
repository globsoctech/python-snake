const SNIPPETS: Array<(level: number) => string> = [
  (level) => `name = "Py${level}"\nprint(name)`,
  (level) => `total = ${level * 3} + 7\nprint(total)`,
  (level) => `items = [${level}, ${level + 1}, ${level + 2}]\nprint(len(items))`,
  (level) => `def greet(n):\n    return f"Hi {n}"\nprint(greet(${level}))`,
  (level) => `nums = [x * 2 for x in range(${level})]\nprint(nums[-1])`,
  (level) => `data = {"lvl": ${level}, "ok": True}\nprint(data["lvl"])`,
  (level) => `score = 0\nfor i in range(${level}):\n    score += i\nprint(score)`,
  (level) => `def fib(n):\n    a, b = 0, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a\nprint(fib(${level + 2}))`,
];

export function generateCode(level: number): string {
  const index = Math.min(level - 1, SNIPPETS.length - 1);
  const extra = level > SNIPPETS.length ? '\nprint("done")' : '';
  return SNIPPETS[index](level) + extra;
}

export function levelBonus(level: number): number {
  return level * 50;
}
