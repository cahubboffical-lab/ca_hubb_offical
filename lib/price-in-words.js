const ones = [
  "", "one", "two", "three", "four",
  "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen",
  "fourteen", "fifteen", "sixteen",
  "seventeen", "eighteen", "nineteen"
];

const tens = [
  "", "", "twenty", "thirty", "forty",
  "fifty", "sixty", "seventy", "eighty", "ninety"
];

function numberToWords(number) {
  if (number < 20) return ones[number];

  if (number < 100) {
    return tens[Math.floor(number / 10)] +
      (number % 10 ? "-" + ones[number % 10] : "");
  }

  const units = [
    [1000000000, "arab"],
    [10000000, "crore"],
    [100000, "lakh"],
    [1000, "thousand"],
    [100, "hundred"]
  ];

  for (const [value, label] of units) {
    if (number >= value) {
      const remainder = number % value;

      return numberToWords(Math.floor(number / value)) +
        " " + label +
        (remainder ? " " + numberToWords(remainder) : "");
    }
  }

  return "";
}

export function priceInWords(value) {
  if (
    value === null ||
    value === undefined ||
    !["number", "string"].includes(typeof value) ||
    (typeof value === "string" && !/^\d+(\.\d{1,2})?$/.test(value.trim()))
  ) {
    return "";
  }

  const amount = Number(value);

  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount >= 1000000000000
  ) {
    return "";
  }

  const totalPaisa = Math.round(amount * 100);
  if (!totalPaisa) return "";

  const rupees = Math.floor(totalPaisa / 100);
  const paisa = totalPaisa % 100;

  let result = rupees
    ? numberToWords(rupees) + (rupees === 1 ? " rupee" : " rupees")
    : "";

  if (paisa) {
    result += (result ? " and " : "") +
      numberToWords(paisa) +
      (paisa === 1 ? " paisa" : " paisa");
  }

  return result.charAt(0).toUpperCase() + result.slice(1);
}