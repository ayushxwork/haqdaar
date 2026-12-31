/** The digit zero of each script. Its other nine digits follow it in order. */
const ZEROS = [..."०০੦૦୦௦౦೦൦۰٠"];

/**
 * Turns what a person typed into the form the app reads: local digits become 0 to 9, and the commas
 * inside "10,000" go, as do the signs in "₹2000", "2000/-" and "60%". Anything else stays, so that
 * the person sees what is wrong. "Rs." stays too: removing it as it is typed would leave its dot
 * behind, and "Rs.2000" would be read as 0.2.
 */
export function plainNumberText(typed: string): string {
  return typed
    .replace(/\p{Nd}/gu, (digit) => {
      const zero = ZEROS.find((z) => digit >= z && digit.charCodeAt(0) - z.charCodeAt(0) < 10);
      return zero ? String(digit.charCodeAt(0) - zero.charCodeAt(0)) : digit;
    })
    .replace(/[,٬₹%]|\/-/g, "")
    .replace("٫", ".");
}

/** The number in that text, or NaN. Stricter than `Number`, which also reads "" and "0x10". */
export function parseNumberText(text: string): number {
  return /^(\d+\.?\d*|\.\d+)$/.test(text.trim()) ? Number(text) : NaN;
}
