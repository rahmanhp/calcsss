import type { ModeContentSet } from "../modeContent";

const SHARED_SHORTCUTS = [
  { keys: "Alt + 1 … Alt + 5", action: "Switch between Standard, Scientific, Convert, Currency and Date" },
  { keys: "/", action: "Search your calculation history" },
  { keys: "F", action: "Turn fullscreen on or off (Esc also leaves it)" },
];

export const en: ModeContentSet = {
  standard: {
    mode: "standard",
    title: "Online Calculator — Free, Fast & Simple | Calcsss",
    description:
      "Free online calculator with a live result preview, keyboard support, memory keys and a searchable history. Works on desktop, tablet and phone — no ads, no sign-up.",
    keywords: [
      "online calculator",
      "calculator",
      "free calculator",
      "simple calculator",
      "basic calculator",
      "percentage calculator",
      "calculator with history",
      "web calculator",
    ],
    h1: "Free online calculator",
    intro: [
      "Calcsss is a free online calculator for everyday math: adding up a bill, splitting costs, working out a discount or checking a percentage. Type with your keyboard or tap the keys — the expression stays on screen, and a live preview shows the answer before you press =.",
      "Every result is saved to a searchable history in your own browser, so you can pin the numbers you need again and reuse any expression or result with one tap. Nothing is sent to a server and there is nothing to install or sign up for.",
    ],
    steps: {
      title: "How to use the online calculator",
      items: [
        "Type a number with your keyboard or tap the number keys.",
        "Add an operator (+, −, ×, ÷) and the next number. Use ( ) for brackets and % for percentages.",
        "Made a typo? The ⌫ key next to C deletes the last digit, and C clears everything.",
        "Watch the LIVE preview under the expression — it shows what = will return while you type.",
        "Press = or Enter to get the result. It is saved to History automatically.",
        "Keep going from the result with another operator, or start a new calculation by typing a number.",
      ],
    },
    features: {
      title: "What the calculator can do",
      items: [
        { name: "Live preview", text: "See the answer while you type, without committing it to history." },
        { name: "Correct order of operations", text: "Multiplication and division are worked out before addition and subtraction; brackets come first." },
        { name: "Percentages", text: "50% × 40 returns 20, and 200 + 10% adds ten percent of 200." },
        { name: "Memory keys", text: "MC, MR, M+, M− and MS keep a running total that survives a page reload." },
        { name: "History with search and pins", text: "Your last 25 calculations, searchable by expression or result. Pinned entries are never trimmed." },
        { name: "Copy result", text: "Copy the current result to the clipboard with one click." },
        { name: "Fullscreen", text: "Hide everything but the calculator and history and fill the height of the screen, like a calculator app — press F or the fullscreen button." },
        { name: "10 languages", text: "English, Bahasa Indonesia, 中文, हिन्दी, Español, Français, Português, Русский, 日本語 and Deutsch — pick one from the language menu." },
      ],
    },
    shortcuts: [
      { keys: "0–9 and .", action: "Type numbers" },
      { keys: "+  -  *  /", action: "Add, subtract, multiply, divide" },
      { keys: "%", action: "Percent" },
      { keys: "( and )", action: "Brackets" },
      { keys: "Enter or =", action: "Calculate the result" },
      { keys: "Backspace", action: "Delete the last digit" },
      { keys: "Delete", action: "Clear the last entry (CE)" },
      { keys: "Esc", action: "Clear everything (C)" },
      ...SHARED_SHORTCUTS,
    ],
    tables: [
      {
        caption: "Percentage examples",
        columns: ["You type", "Result", "What it means"],
        rows: [
          ["20% × 150", "30", "20 percent of 150"],
          ["150 + 20%", "180", "150 plus 20 percent of 150"],
          ["150 − 20%", "120", "150 minus 20 percent (a 20% discount)"],
          ["30 ÷ 150 × 100", "20", "30 is 20 percent of 150"],
        ],
      },
    ],
    faqs: [
      {
        question: "Is this online calculator free?",
        answer: "Yes. Calcsss is completely free, has no ads and needs no account. It runs entirely in your browser.",
      },
      {
        question: "Does the calculator follow the order of operations?",
        answer:
          "Yes. Brackets are worked out first, then powers, then multiplication and division, then addition and subtraction — so 2 + 3 × 4 returns 14, not 20.",
      },
      {
        question: "How do I calculate a percentage?",
        answer:
          "Type the percentage followed by % and multiply: 15% × 80 returns 12. To add or remove a percentage, type 80 + 15% or 80 − 15%.",
      },
      {
        question: "Where is my calculation history stored?",
        answer:
          "In your browser's local storage on this device only. It is never uploaded. Clearing your browser data or pressing the trash icon removes it.",
      },
      {
        question: "Can I use the calculator with my keyboard?",
        answer:
          "Yes. Numbers, operators, Enter, Backspace, Delete and Esc all work, Alt + 1 to Alt + 5 switch between the calculator modes, and F turns fullscreen on and off.",
      },
      {
        question: "Can I use the calculator in fullscreen?",
        answer:
          "Yes. Press F or the fullscreen button next to the mode name. The page around the calculator disappears and the calculator fills the height of your screen, with bigger keys, like a calculator app. Press F, Esc or the same button to go back.",
      },
      {
        question: "Does it work on my phone?",
        answer:
          "Yes. The layout adapts to phones and tablets: the mode bar sits above the calculator and History opens in a sheet from the bottom of the screen.",
      },
      {
        question: "Is Calcsss available in other languages?",
        answer:
          "Yes. Calcsss speaks 10 languages: English, Indonesian, Chinese, Hindi, Spanish, French, Portuguese, Russian, Japanese and German. Choose one from the language menu in the navigation bar; numbers keep the same format in every language.",
      },
    ],
  },
  scientific: {
    mode: "scientific",
    title: "Scientific Calculator Online — sin, cos, log, powers | Calcsss",
    description:
      "Free online scientific calculator with trigonometry (sin, cos, tan and inverses), logarithms, powers, roots, factorials, π and e, degrees or radians, memory and history.",
    keywords: [
      "scientific calculator",
      "online scientific calculator",
      "scientific calculator online free",
      "trigonometry calculator",
      "sin cos tan calculator",
      "log calculator",
      "exponent calculator",
      "factorial calculator",
    ],
    h1: "Scientific calculator online",
    intro: [
      "The Calcsss scientific calculator covers the functions you need for school, university and engineering work: sine, cosine and tangent with their inverses, natural and base-10 logarithms, powers and roots, factorials, reciprocals and the constants π and e.",
      "Switch between degrees and radians with one key, keep values in memory, and recall the last answer with Ans. A live preview shows the result as you type, and every calculation lands in a searchable history.",
    ],
    steps: {
      title: "How to use the scientific calculator",
      items: [
        "Pick DEG or RAD first — trigonometric functions use the selected angle unit (degrees by default).",
        "Tap a function such as sin, log or √. It opens a bracket for you, for example sin(.",
        "Type the value and close the bracket with ( ) or the ) key, e.g. sin(30).",
        "Use INV to switch to the inverse functions: sin⁻¹, cos⁻¹, tan⁻¹, eˣ and 10ˣ.",
        "Press = to evaluate. Ans brings back the previous answer for the next step.",
      ],
    },
    features: {
      title: "Scientific functions",
      items: [
        { name: "Trigonometry", text: "sin, cos, tan and their inverses (arcsin, arccos, arctan) in degrees or radians." },
        { name: "Logarithms", text: "ln (natural log) and log (base 10); INV turns them into eˣ and 10ˣ." },
        { name: "Powers and roots", text: "x², xʸ for any power, √ for square roots and EXP for scientific notation (×10ⁿ)." },
        { name: "Factorial and reciprocal", text: "n! for factorials and 1/x for reciprocals." },
        { name: "Constants", text: "π (pi ≈ 3.14159) and e (Euler's number ≈ 2.71828)." },
        { name: "Ans and memory", text: "Reuse the last answer, and store values with MS, M+ and M−." },
      ],
    },
    shortcuts: [
      { keys: "( and )", action: "Open and close brackets" },
      { keys: "^", action: "Power (xʸ)" },
      { keys: "!", action: "Factorial" },
      { keys: "p", action: "Insert π" },
      { keys: "e", action: "Insert e" },
      { keys: "Enter or =", action: "Calculate the result" },
      { keys: "Backspace", action: "Delete the last character" },
      { keys: "Esc", action: "Clear everything" },
      ...SHARED_SHORTCUTS,
    ],
    tables: [
      {
        caption: "Common trigonometric values (degrees)",
        columns: ["Angle", "sin", "cos", "tan"],
        rows: [
          ["0°", "0", "1", "0"],
          ["30°", "0.5", "0.866025", "0.577350"],
          ["45°", "0.707107", "0.707107", "1"],
          ["60°", "0.866025", "0.5", "1.732051"],
          ["90°", "1", "0", "undefined"],
        ],
      },
      {
        caption: "Function reference",
        columns: ["Key", "Meaning", "Example", "Result"],
        rows: [
          ["log", "Logarithm, base 10", "log(1000)", "3"],
          ["ln", "Natural logarithm", "ln(e)", "1"],
          ["xʸ", "Power", "2^10", "1,024"],
          ["√", "Square root", "√(144)", "12"],
          ["n!", "Factorial", "5!", "120"],
          ["1/x", "Reciprocal", "1/8", "0.125"],
        ],
      },
    ],
    faqs: [
      {
        question: "How do I switch between degrees and radians?",
        answer:
          "Press the DEG key in Scientific mode. It toggles to RAD and back; the current unit is also shown at the top of the display.",
      },
      {
        question: "How do I calculate arcsin, arccos or arctan?",
        answer: "Turn on INV, then press sin, cos or tan — the keys change to sin⁻¹, cos⁻¹ and tan⁻¹. In degrees, sin⁻¹(1) returns 90.",
      },
      {
        question: "What is the difference between log and ln?",
        answer: "log is the logarithm to base 10 (log(100) = 2); ln is the natural logarithm to base e (ln(e) = 1).",
      },
      {
        question: "How do I enter a number in scientific notation?",
        answer: "Type the number, press EXP and type the exponent: 3 EXP 8 means 3 × 10⁸.",
      },
      {
        question: "What does Ans do?",
        answer: "Ans inserts the result of your previous calculation, so you can build multi-step calculations without retyping numbers.",
      },
    ],
  },
  convert: {
    mode: "convert",
    title: "Unit Converter — Length, Weight, Temperature & More | Calcsss",
    description:
      "Free online unit converter for length, weight, temperature, area, volume, speed, data and time. Convert km to miles, kg to lb, °C to °F and more, instantly.",
    keywords: [
      "unit converter",
      "unit conversion",
      "km to miles",
      "kg to lbs",
      "celsius to fahrenheit",
      "cm to inches",
      "measurement converter",
      "metric converter",
    ],
    h1: "Unit converter",
    intro: [
      "Convert between metric and imperial units in eight categories: length, weight, temperature, area, volume, speed, data and time. Type a value and the converted result updates instantly — no convert button needed.",
      "Pick units from the From and To menus, swap them with one tap, or switch which field you type in. Calcsss remembers your last units for each category.",
    ],
    steps: {
      title: "How to convert units",
      items: [
        "Choose a category: Length, Weight, Temperature, Area, Volume, Speed, Data or Time.",
        "Select the unit you have in From and the unit you want in To.",
        "Type the value with the keypad or your keyboard — the other field updates as you type.",
        "Use the ⇆ button to swap units, or ⇅ (or the arrow keys) to type in the other field instead.",
      ],
    },
    features: {
      title: "Supported units",
      items: [
        { name: "Length", text: "Millimeter, centimeter, meter, kilometer, inch, foot, yard, mile, nautical mile." },
        { name: "Weight", text: "Milligram, gram, kilogram, metric ton, ounce, pound, stone." },
        { name: "Temperature", text: "Celsius, Fahrenheit and Kelvin, including negative values." },
        { name: "Area", text: "Square centimeter, square meter, square kilometer, hectare, square inch, square foot, acre, square mile." },
        { name: "Volume", text: "Milliliter, liter, cubic meter, teaspoon, tablespoon, fluid ounce, cup, US gallon." },
        { name: "Speed, data and time", text: "m/s, km/h, mph, knots, ft/s; bits to terabytes and KiB to GiB; milliseconds to years." },
      ],
    },
    shortcuts: [
      { keys: "0–9 and .", action: "Type the value" },
      { keys: "Backspace", action: "Delete the last digit" },
      { keys: "Esc", action: "Reset to 0" },
      { keys: "- (minus)", action: "Negative value (Temperature only)" },
      { keys: "↑ / ↓", action: "Type in the other field" },
      ...SHARED_SHORTCUTS,
    ],
    tables: [
      {
        caption: "Common conversions",
        columns: ["From", "To", "Factor"],
        rows: [
          ["1 kilometer", "miles", "0.621371"],
          ["1 mile", "kilometers", "1.609344"],
          ["1 inch", "centimeters", "2.54"],
          ["1 foot", "meters", "0.3048"],
          ["1 kilogram", "pounds", "2.204623"],
          ["1 pound", "kilograms", "0.453592"],
          ["1 liter", "US gallons", "0.264172"],
          ["1 km/h", "mph", "0.621371"],
        ],
      },
      {
        caption: "Temperature conversion",
        columns: ["Celsius", "Fahrenheit", "Kelvin"],
        rows: [
          ["−40 °C", "−40 °F", "233.15 K"],
          ["0 °C", "32 °F", "273.15 K"],
          ["20 °C", "68 °F", "293.15 K"],
          ["37 °C", "98.6 °F", "310.15 K"],
          ["100 °C", "212 °F", "373.15 K"],
        ],
      },
    ],
    faqs: [
      {
        question: "How do I convert Celsius to Fahrenheit?",
        answer: "Multiply by 9/5 and add 32: °F = °C × 9/5 + 32. So 25 °C is 77 °F. In Calcsss, pick Temperature, Celsius → Fahrenheit and type the value.",
      },
      {
        question: "How many miles are in a kilometer?",
        answer: "One kilometer is 0.621371 miles, and one mile is exactly 1.609344 kilometers.",
      },
      {
        question: "How many pounds are in a kilogram?",
        answer: "One kilogram is about 2.204623 pounds; one pound is exactly 0.45359237 kilograms.",
      },
      {
        question: "What is the difference between MB and MiB?",
        answer:
          "MB (megabyte) uses powers of 10: 1 MB = 1,000,000 bytes. MiB (mebibyte) uses powers of 2: 1 MiB = 1,048,576 bytes. Storage makers use MB/GB; many operating systems report MiB/GiB.",
      },
      {
        question: "Are the gallons and cups US or imperial?",
        answer: "US customary units: 1 US gallon is 3.785411784 liters and 1 US cup is about 236.6 milliliters.",
      },
    ],
  },
  currency: {
    mode: "currency",
    title: "Currency Converter — Exchange Rates & Crypto Prices | Calcsss",
    description:
      "Free currency converter with daily exchange rates for 30+ currencies (USD, EUR, GBP, JPY, IDR and more) plus live prices for Bitcoin, Ethereum and other top cryptocurrencies.",
    keywords: [
      "currency converter",
      "exchange rate",
      "usd to idr",
      "eur to usd",
      "currency calculator",
      "money converter",
      "exchange rate today",
      "rupiah converter",
      "crypto converter",
      "btc to usd",
    ],
    h1: "Currency converter",
    intro: [
      "Convert between more than 30 currencies using official daily reference rates. Type an amount and the converted value updates instantly; the line under the fields shows the rate for one unit and the date the rates were published.",
      "Rates come from Frankfurter, a free open-source service that republishes the reference rates of the European Central Bank and other central banks. They are updated once per working day, cached in your browser and refreshed at most once a day — if you are offline, Calcsss keeps using the last rates it saved and tells you how old they are.",
      "Switch the chip above the fields to Crypto to price ten popular cryptocurrencies — Bitcoin, Ethereum, Tether, XRP, BNB, Solana, USD Coin, Dogecoin, Cardano and Chainlink — in any of the supported currencies, or against each other. Crypto prices come from Coinbase and refresh every few minutes.",
    ],
    steps: {
      title: "How to convert currency",
      items: [
        "Choose Fiat for regular currencies or Crypto for Bitcoin and other coins.",
        "Pick the currency you have in From — the list shows each code with its name, e.g. USD · US Dollar.",
        "Pick the currency you want in To.",
        "Type the amount. The converted amount appears straight away.",
        "Swap the two currencies with ⇆, or press ⇅ to type the amount in the other currency.",
        "Check “Rates as of …” (or “Prices as of …” for crypto) to see how fresh the numbers are.",
      ],
    },
    features: {
      title: "Currency converter features",
      items: [
        { name: "Daily reference rates", text: "Published once per working day around 16:00 CET; weekends and holidays keep the last working day's rates." },
        { name: "30+ currencies", text: "Major and Asia-Pacific currencies, including USD, EUR, GBP, JPY, CNY, IDR, SGD, MYR, THB, PHP, KRW, INR and AUD." },
        { name: "Crypto prices", text: "BTC, ETH, USDT, XRP, BNB, SOL, USDC, DOGE, ADA and LINK from Coinbase, refreshed at most every 5 minutes." },
        { name: "Works offline", text: "The last rates are stored in your browser, labelled with their date." },
        { name: "Sensible rounding", text: "Rupiah, yen, won, forint and króna are shown without decimals; other currencies with two." },
        { name: "Private", text: "Amounts never leave your device — only the public rate table is downloaded." },
      ],
    },
    shortcuts: [
      { keys: "0–9 and .", action: "Type the amount" },
      { keys: "Backspace", action: "Delete the last digit" },
      { keys: "Esc", action: "Reset to 0" },
      { keys: "↑ / ↓", action: "Type in the other currency" },
      ...SHARED_SHORTCUTS,
    ],
    tables: [
      {
        caption: "Supported currencies",
        columns: ["Code", "Currency"],
        rows: [
          ["AUD", "Australian Dollar"],
          ["BRL", "Brazilian Real"],
          ["CAD", "Canadian Dollar"],
          ["CHF", "Swiss Franc"],
          ["CNY", "Chinese Yuan"],
          ["EUR", "Euro"],
          ["GBP", "British Pound"],
          ["HKD", "Hong Kong Dollar"],
          ["IDR", "Indonesian Rupiah"],
          ["INR", "Indian Rupee"],
          ["JPY", "Japanese Yen"],
          ["KRW", "South Korean Won"],
          ["MXN", "Mexican Peso"],
          ["MYR", "Malaysian Ringgit"],
          ["NZD", "New Zealand Dollar"],
          ["PHP", "Philippine Peso"],
          ["SGD", "Singapore Dollar"],
          ["THB", "Thai Baht"],
          ["TRY", "Turkish Lira"],
          ["USD", "US Dollar"],
          ["ZAR", "South African Rand"],
        ],
      },
      {
        caption: "Supported cryptocurrencies",
        columns: ["Code", "Coin"],
        rows: [
          ["BTC", "Bitcoin"],
          ["ETH", "Ethereum"],
          ["USDT", "Tether"],
          ["XRP", "XRP"],
          ["BNB", "BNB"],
          ["SOL", "Solana"],
          ["USDC", "USD Coin"],
          ["DOGE", "Dogecoin"],
          ["ADA", "Cardano"],
          ["LINK", "Chainlink"],
        ],
      },
    ],
    faqs: [
      {
        question: "Where do the exchange rates come from?",
        answer:
          "From Frankfurter (frankfurter.dev), which publishes the official reference rates of the European Central Bank and other institutions. They are mid-market reference rates, not the rates a bank or card provider charges.",
      },
      {
        question: "How often are the rates updated?",
        answer:
          "Once per working day, around 16:00 CET. Calcsss checks for new rates at most once a day and shows the publication date next to the result.",
      },
      {
        question: "Why is my bank's rate different?",
        answer:
          "Banks, card networks and exchange offices add a margin or fee to the reference rate. Use the result as a guide, not as a quote for a transaction.",
      },
      {
        question: "Does the currency converter work offline?",
        answer: "Yes, with the last rates it downloaded. When it can't reach the rate service it says so and keeps showing the saved rates with their date.",
      },
      {
        question: "How do I convert US dollars to Indonesian rupiah?",
        answer: "Choose USD in From and IDR in To, then type the amount. The line under the fields shows how many rupiah one dollar buys at the latest reference rate.",
      },
      {
        question: "How do I convert Bitcoin to dollars?",
        answer:
          "Switch to Crypto, choose BTC in From and USD in To, then type the amount. Prices come from Coinbase, refresh every few minutes and are shown with the time they were fetched; they are indicative, not an exchange quote.",
      },
    ],
  },
  date: {
    mode: "date",
    title: "Date Calculator — Days Between Dates, Add & Subtract | Calcsss",
    description:
      "Free date calculator: count the days, weeks, months and years between two dates, or add and subtract days, months and years from a date. Handles leap years and month ends.",
    keywords: [
      "date calculator",
      "days between dates",
      "day counter",
      "add days to date",
      "date difference",
      "how many days until",
      "age calculator",
      "subtract days from date",
    ],
    h1: "Date calculator",
    intro: [
      "Find out how many days, weeks, months and years are between two dates — for deadlines, project plans, holidays, notice periods or someone's age. Or start from a date and add or subtract years, months and days to get the exact calendar date.",
      "Calcsss counts on the calendar the way people do: whole years first, then whole months, then the remaining days, and it handles leap years and short months for you.",
    ],
    steps: {
      title: "How to use the date calculator",
      items: [
        "Choose Difference to compare two dates, or Add / Subtract to move from a date.",
        "Difference: set the From and To dates with the calendar picker, or tap Today. Tap the month title to jump to a month, and tap it again to pick a year.",
        "Read the result as years, months and days, plus the total in days and in weeks.",
        "Add / Subtract: pick a start date, choose Add or Subtract, and set the years, months and days.",
        "The result shows the new date with its weekday and how many days away it is.",
      ],
    },
    features: {
      title: "Date calculator features",
      items: [
        { name: "Days between dates", text: "Total days and weeks between any two dates, in either order." },
        { name: "Years, months, days", text: "A calendar-style breakdown such as “11 months, 1 day”." },
        { name: "Add or subtract", text: "Move a date by any number of years, months and days." },
        { name: "Month-end aware", text: "31 January + 1 month gives 28 February (29 in a leap year), never a date in March." },
        { name: "Fast date picker", text: "Jump straight to any month or year from the calendar title — handy for birth dates and long periods." },
        { name: "Weekday included", text: "Every date shows its day of the week, e.g. Wed, 2 Dec 2026." },
      ],
    },
    shortcuts: SHARED_SHORTCUTS,
    tables: [
      {
        caption: "Examples",
        columns: ["Calculation", "Result"],
        rows: [
          ["1 Jan 2026 → 2 Dec 2026", "11 months, 1 day (335 days)"],
          ["2 Dec 2026 + 90 days", "Tue, 2 Mar 2027"],
          ["31 Jan 2027 + 1 month", "Sun, 28 Feb 2027"],
          ["29 Feb 2028 + 1 year", "Wed, 28 Feb 2029"],
          ["2 Dec 2026 − 6 months", "Tue, 2 Jun 2026"],
        ],
      },
    ],
    faqs: [
      {
        question: "How do I count the days between two dates?",
        answer: "Open Difference, set the From and To dates, and read the total under the result — for example, 1 January to 2 December 2026 is 335 days.",
      },
      {
        question: "Is the end date included in the count?",
        answer: "No. The result is the number of days from the start date to the end date, so from Monday to Tuesday is 1 day. Add 1 if you need to count both days.",
      },
      {
        question: "What happens when I add a month to 31 January?",
        answer: "The date is clamped to the last day of the shorter month: 31 January + 1 month is 28 February, or 29 February in a leap year.",
      },
      {
        question: "Can I calculate my age with it?",
        answer: "Yes. Put your birth date in From and today in To — the years, months and days in the result are your exact age.",
      },
      {
        question: "Does it handle leap years?",
        answer: "Yes. All calculations use the real calendar, including 29 February in leap years.",
      },
    ],
  },
};
