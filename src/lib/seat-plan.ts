import type { Car, Config } from "./ride";

type ClassId = Car["id"];
type Load = { small: number; medium: number; large: number };
export const trunkLimits = {
  SEDAN: { small: 6, medium: 3, large: 2, units: 6 },
  SUV: { small: 8, medium: 4, large: 3, units: 9 },
  HIACE: { small: 12, medium: 8, large: 5, units: 16 },
};

export function trunk(id: ClassId, people: number, maxLarge?: number) {
  const limit = trunkLimits[id];
  const units = Math.min(
    limit.units,
    maxLarge !== undefined && maxLarge < limit.large
      ? maxLarge * 3
      : limit.units,
    id === "SUV" && people >= 5 ? (people === 5 ? 3 : 0) : limit.units,
  );
  return {
    units,
    small: Math.min(limit.small, units),
    medium: Math.min(limit.medium, Math.floor(units / 2)),
    large: Math.min(limit.large, Math.floor(units / 3)),
  };
}

export function fullness(limit: ReturnType<typeof trunk>, bags: Load) {
  const ratio = (n: number, max: number) => (n === 0 ? 0 : n / max);
  return Math.max(
    ratio(bags.small, limit.small),
    ratio(bags.medium, limit.medium),
    ratio(bags.large, limit.large),
    ratio(bags.small + 2 * bags.medium + 3 * bags.large, limit.units),
  );
}

// Prefer the fewest occupied seats, then the fewest moved bags.
export function seatPlan(
  limit: ReturnType<typeof trunk>,
  vacant: number,
  bags: Load,
) {
  if (vacant <= 0 || bags.large > limit.large || fullness(limit, bags) <= 1)
    return;
  for (let seats = 1; seats <= vacant; seats++) {
    for (let medium = Math.min(bags.medium, seats); medium >= 0; medium--) {
      for (
        let small = 0;
        small <= Math.min(bags.small, 2 * (seats - medium));
        small++
      ) {
        if (
          fullness(limit, {
            ...bags,
            small: bags.small - small,
            medium: bags.medium - medium,
          }) <= 1
        )
          return { small, medium };
      }
    }
  }
}

// Capacity can be shown immediately while the server prices the new load.
export function fittingVehicles(
  config: Config,
  people: number,
  bags: Load,
  infantSeats: number,
  allowRearSeats: boolean,
) {
  if (bags.small + bags.medium + bags.large > 20) return [];
  return (["SEDAN", "SUV", "HIACE"] as const).flatMap(id => {
    const car = config.cars.find(vehicle => vehicle.id === id);
    if (!car?.active || car.seats < people ||
        infantSeats > (config.extrasPolicy?.childSeatMax?.[id] ?? car.seats)) return [];
    const limit = trunk(id, people, car.bags);
    const seatBags = allowRearSeats ? seatPlan(limit, car.seats - people, bags) : undefined;
    // Hiace can take overflow on the roof rack.
    if (id !== "HIACE" && !seatBags && fullness(limit, bags) > 1) return [];
    return [{ car, seatBags }];
  });
}

// Each column is an alternative, with the other two quantities held fixed.
export function remainingBags(limit: ReturnType<typeof trunk>, bags: Load, vacant = 0) {
  const remaining = {small:0,medium:0,large:0};
  const room = 20 - bags.small - bags.medium - bags.large;
  for (const size of ["small","medium","large"] as const) {
    for (let n=1; n<=room; n++) {
      const next={...bags,[size]:bags[size]+n};
      if(fullness(limit,next)>1 && !seatPlan(limit,vacant,next)) break;
      remaining[size]=n;
    }
  }
  return remaining;
}
