import type { LocalBusinessInput } from "../src/builders";

export const CAFE: LocalBusinessInput = {
  kind: "Restaurant",
  name: { en: "Sample Cafe", ar: "مقهى العينة" },
  url: "https://cafe.example",
  logo: "https://cafe.example/logo.png",
  telephone: "+971 4 000 0000",
  address: {
    street: { en: "1 Example Street", ar: "شارع المثال ١" },
    locality: { en: "Business Bay", ar: "الخليج التجاري" },
    emirate: "Dubai",
  },
  hours: [
    { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00", closes: "22:00" },
    { days: ["Saturday", "Sunday"], opens: "09:00", closes: "23:00" },
  ],
  geo: { lat: 25.185, lng: 55.265 },
  image: ["https://cafe.example/front.jpg"],
  priceRange: "AED 30-80",
};
