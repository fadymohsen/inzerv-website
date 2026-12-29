import { cacheLife, cacheTag } from "next/cache";
import { API_URL } from "./config";
import type { Car, Config } from "./ride";

const fallback: Car[] = [
  { id: "SEDAN", seats: 4, bags: 2, image: "", active: true },
  { id: "SUV", seats: 6, bags: 3, image: "", active: true },
  { id: "HIACE", seats: 13, bags: 5, image: "", active: true },
];
export async function getLimousineCategories() {
  "use cache";
  cacheLife("minutes");
  cacheTag("limousine-categories");
  try {
    const response = await fetch(
      `${process.env.API_URL ?? API_URL}/limousine/request-config`,
      { signal: AbortSignal.timeout(3500) },
    );
    if (response.ok) {
      const config: Config = await response.json();
      return config.cars.filter((car) => car.active);
    }
  } catch {
    /* The gallery remains available while the booking API is offline. */
  }
  return fallback;
}
