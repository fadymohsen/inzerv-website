import { Fragment } from "react";
import { remainingBags, seatPlan, trunk, fullness } from "@/lib/seat-plan";
import { models, type Car } from "@/lib/ride";
import "./builder.css";

const sizes = ["small", "medium", "large"] as const;
export type Size = (typeof sizes)[number];
export type Bags = Record<Size, number>;
const paint = { small: "#4ae0c8", medium: "#ffc368", large: "#ff8b73" };
const layouts = { SEDAN: [2, 3], SUV: [2, 3, 2], HIACE: [2, 3, 3, 3, 3] };

function Suitcase({ size }: { size: Size }) {
  return (
    <g fill={paint[size]} stroke="#082d48" strokeWidth="2">
      <path
        d="M-5-11v-7H5v7M-7 12v4m14-4v4"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <rect x="-12" y="-13" width="24" height="27" rx="5" />
      <path d="M-6-8V9M0-8V9M6-8V9" strokeOpacity=".26" strokeLinecap="round" />
      <path d="M-7-10H6" stroke="white" strokeOpacity=".6" />
    </g>
  );
}

function Seat({ index, occupied }: { index: number; occupied: boolean }) {
  const driver = index === 0;
  const shirt = ["#fff", "#ff8674", "#54e1ce", "#ffc052", "#b3a0ff", "#75beff"][
    index % 6
  ];
  const skin = ["#ebaa72", "#ffcfaa", "#b66d43", "#df9663"][index % 4];
  return (
    <>
      <rect
        x="-21"
        y="-22"
        width="42"
        height="44"
        rx="12"
        fill="url(#rb-leather)"
        stroke="#53738a"
        strokeWidth="1.6"
      />
      <rect x="10" y="-17" width="10" height="34" rx="5" fill="#3b6079" />
      <path
        d="M-14-12v24"
        stroke="#67869b"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {occupied && (
        <g className={driver ? "rb-driver" : "rb-person"}>
          {driver && (
            <circle
              cx="-24"
              r="11"
              fill="#0a1e35"
              stroke="#b9cbda"
              strokeWidth="3"
            />
          )}
          <ellipse cy="3" rx="19" ry="22" fill="#020f1c" opacity=".48" />
          <rect x="-10" y="-20" width="24" height="40" rx="11" fill={shirt} />
          {[-1, 1].map((side) => (
            <g key={side} transform={`scale(1 ${side})`}>
              <path
                d="M1 14L-15 12"
                stroke={shirt}
                strokeWidth="9"
                strokeLinecap="round"
              />
              <circle cx="-18" cy="11" r="4.5" fill={skin} />
            </g>
          ))}
          <circle cx="-3" r="13" fill={skin} />
          <path
            d="M-9-11Q-2-18 9-11Q21 0 9 11Q1 18-10 10Q-5 5-9-11Z"
            fill={driver ? "#0a2842" : index % 3 === 1 ? "#552e29" : "#211e2d"}
          />
          <path
            d="M-3-9q10-4 12 5"
            stroke="#fff"
            strokeOpacity=".28"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          {driver && (
            <path
              d="M-7-12V12"
              stroke="#69efe4"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}
        </g>
      )}
    </>
  );
}

function Cabin({
  id,
  people,
  bags,
  rack,
  seatBags,
}: {
  id: Car["id"];
  people: number;
  bags: Bags;
  rack: boolean;
  seatBags?: Pick<Bags, "small" | "medium">;
}) {
  const rows = layouts[id],
    van = id === "HIACE";
  const left = van ? 14 : id === "SUV" ? 40 : 64;
  const right = 560 - left;
  const front = left + (van ? 91 : 135);
  const trunk = right - 87;
  const spacing = (trunk - front) / rows.length;
  const secured: (Size | "pair")[] = seatBags
    ? [
        ...Array.from({ length: Math.ceil(seatBags.small / 2) }, (_, i) =>
          seatBags.small - i * 2 >= 2 ? "pair" : "small",
        ),
        ...Array(seatBags.medium).fill("medium"),
      ]
    : [];
  const luggage = sizes
    .flatMap((size) =>
      Array.from({ length: bags[size] }, (_, i) => ({ size, key: size + i })),
    )
    .slice(0, 20);
  const cols = luggage.length > 10 ? 4 : luggage.length > 4 ? 3 : 2;
  const lines = Math.max(1, Math.ceil(luggage.length / cols));
  return (
    <svg
      viewBox="0 0 560 222"
      className="rb-illustration"
      aria-hidden="true"
      direction="ltr"
    >
      <defs>
        <linearGradient id="rb-leather" x2="0" y2="1">
          <stop stopColor="#708698" />
          <stop offset=".22" stopColor="#34465a" />
          <stop offset=".5" stopColor="#152538" />
          <stop offset=".82" stopColor="#304456" />
          <stop offset="1" stopColor="#677e92" />
        </linearGradient>
        <linearGradient id="rb-hood">
          <stop stopColor="#6d8899" />
          <stop offset=".13" stopColor="#f8ffff" />
          <stop offset=".82" stopColor="#b1c5ce" />
          <stop offset="1" stopColor="#718897" />
        </linearGradient>
        <radialGradient id="rb-lamp">
          <stop stopColor="#fff" />
          <stop offset=".5" stopColor="#96f6ff" stopOpacity=".4" />
          <stop offset="1" stopColor="#9ffaff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rb-metal" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".18" stopColor="#9ec2d5" />
          <stop offset=".48" stopColor="#f9ffff" />
          <stop offset=".86" stopColor="#beddea" />
          <stop offset="1" stopColor="#7195ae" />
        </linearGradient>
        <linearGradient id="rb-glass">
          <stop stopColor="#193752" />
          <stop offset=".48" stopColor="#427590" />
          <stop offset="1" stopColor="#102740" />
        </linearGradient>
      </defs>
      <g key={id} className="rb-drive">
        <path
          d={`M${left + 90} 25 H${right - 65} Q${right} 25 ${right} 65 V157 Q${right} 197 ${right - 65} 197 H${left + 90} Q${left} 197 ${left} 145 V77 Q${left} 25 ${left + 90} 25Z`}
          fill="url(#rb-metal)"
          stroke="#f1ffff"
          strokeWidth="3"
        />
        <path
          d={`M${left + 12} 75 Q${left + 26} 49 ${front - 42} 48 Q${front - 73} 110 ${front - 42} 174 Q${left + 26} 173 ${left + 12} 147Z`}
          fill="url(#rb-hood)"
          stroke="#5f7886"
          strokeWidth="1"
        />
        <path
          d={`M${left + 7} 73q-8 38 0 76l7-9v-58Z`}
          fill="#152635"
          stroke="#648294"
          strokeWidth="2"
        />
        <circle cx={left + 19} cy="111" r="4" fill="#465b69" stroke="#effaff" />
        {[1, -1].map((side) => (
          <g
            key={side}
            transform={side === 1 ? "" : "translate(0 222) scale(1 -1)"}
          >
            {[front - 41, right - 112].map((x) => (
              <g key={x}>
                <rect
                  x={x - 24}
                  y="19"
                  width="48"
                  height="9"
                  rx="4"
                  fill="#091728"
                />
                <path
                  d={`M${x - 29} 29q29-9 58 0`}
                  stroke="#e8f8ff"
                  strokeWidth="3"
                  fill="none"
                />
              </g>
            ))}
            <ellipse
              cx={left + 4}
              cy="56"
              rx="54"
              ry="19"
              fill="url(#rb-lamp)"
              className="rb-light"
            />
            <path d={`M${left + 9} 71q4-27 48-31l-24 24Z`} fill="#20384c" />
            <path
              d={`M${left + 12} 66q4-20 39-25l-22 24Z`}
              fill="#fff"
              stroke="#69efe4"
              strokeWidth="3"
            />
            <path d={`M${right - 34} 33q36 4 29 56l-13-7Z`} fill="#982c36" />
            <path
              d={`M${right - 29} 40q21 4 19 35`}
              stroke="#ff7167"
              strokeWidth="5"
              fill="none"
            />
            <rect
              x={right - 13}
              y="53"
              width="11"
              height="29"
              rx="5"
              fill="#fb6459"
            />
            <path d={`M${front} 30l-8-19q-2-11 17-1l6 19Z`} fill="#cde8f2" />
            <path
              d={`M${front - 18} 34H${trunk + 10}`}
              stroke="#193754"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d={`M${left + 34} 75L${front - 62} 60`}
              stroke="#93b6ca"
              strokeWidth="3"
            />
          </g>
        ))}
        <path
          d={`M${front} 41q-35 0-51 19q-14 51 0 102q16 19 51 19Z`}
          fill="url(#rb-glass)"
        />
        <path
          d={`M${front - 48} 70l43-19v20l-49 25zm-6 36 49-25v8l-50 26Z`}
          fill="#c3edff"
          opacity=".28"
        />
        <path
          d={`M${front - 48} 83l-4 36m6 29-5-25`}
          stroke="#0a2036"
          strokeWidth="3"
        />
        <rect
          x={front - 4}
          y="40"
          width={trunk - front + 11}
          height="142"
          rx="17"
          fill="#071e35"
          stroke="#57788f"
          strokeWidth="3"
        />
        {[1, -1].map((side) => (
          <g
            key={side}
            transform={side === 1 ? "" : "translate(0 222) scale(1 -1)"}
          >
            {rows.map((_, i) => (
              <g key={i} transform={`translate(${front + i * spacing} 28)`}>
                <rect
                  width={spacing - 4}
                  height="10"
                  rx="3"
                  fill="url(#rb-glass)"
                  stroke="#051e32"
                />
                <rect
                  x={spacing - 27}
                  y="-4"
                  width="18"
                  height="4"
                  rx="2"
                  fill="#edfcff"
                  stroke="#536c7e"
                />
              </g>
            ))}
          </g>
        ))}
        {rows.map((n, i) =>
          Array.from({ length: n }, (_, j) => {
            const index = rows.slice(0, i).reduce((a, b) => a + b, 0) + j;
            const load = secured[index - people - 1];
            return (
              <g
                key={index}
                transform={`translate(${front + spacing * (i + 0.5)} ${111 - (j - (n - 1) / 2) * (n === 2 ? 72 : 46)})`}
              >
                {index > 0 && index === people && (
                  <g
                    key={people}
                    className="rb-spark"
                    fill="none"
                    stroke="#80fff3"
                    strokeWidth="3"
                  >
                    <circle r="25" />
                    <path d="M0-38v8M0 30v8M-38 0h8M30 0h8" />
                  </g>
                )}
                <Seat index={index} occupied={index <= people} />
                {load && (
                  <g
                    key={load}
                    className="rb-seat-bag"
                    color="white"
                    data-load={load}
                  >
                    {load === "pair" ? (
                      [-9, 9].map((x) => (
                        <g
                          key={x}
                          transform={`translate(${x} 0) scale(.67 .83)`}
                        >
                          <Suitcase size="small" />
                        </g>
                      ))
                    ) : (
                      <Suitcase size={load} />
                    )}
                    <path d="M-16 15L16-15" stroke="#102236" strokeWidth="6" />
                    <path d="M-16 15L16-15" stroke="#bce7f0" strokeWidth="1" />
                  </g>
                )}
              </g>
            );
          }),
        )}
        <rect
          x={trunk + 11}
          y="44"
          width="57"
          height="134"
          rx="15"
          fill="#112f49"
          stroke="#4b6c83"
          strokeWidth="2"
        />
        {luggage.length > 0 && (
          <path
            key={"hatch" + luggage.length}
            className="rb-hatch"
            d={`M${trunk + 68} 54v114`}
            fill="none"
            stroke="#84fff1"
            strokeWidth="5"
            strokeLinecap="round"
          />
        )}
        {luggage.map(({ size, key }, i) => (
          <g
            key={key}
            color="white"
            transform={`translate(${trunk + 39 + (((i % cols) - (cols - 1) / 2) * 53) / cols} ${111 + ((Math.floor(i / cols) - (lines - 1) / 2) * 122) / lines}) scale(${Math.min(2 / cols, 3 / lines) * { small: 0.72, medium: 0.86, large: 1 }[size]})`}
          >
            <g className="rb-pack">
              <Suitcase size={size} />
            </g>
          </g>
        ))}
        {rack && (
          <g className="rb-rack" stroke="#ffd074" strokeWidth="4" fill="none">
            <rect x={trunk + 8} y="40" width="63" height="142" rx="13" />
            <path d={`M${trunk + 8} 82h63m-63 56h63`} />
          </g>
        )}
      </g>
    </svg>
  );
}

export function RideBuilder({
  ar,
  people,
  bags,
  onBag,
  passengerControl,
  car,
  cars,
  assist,
  seatBags: quotedSeats,
  allowSeats,
  previewSeats,
  offerControl,
  price,
}: {
  ar: boolean;
  people: number;
  bags: Bags;
  onBag: (size: Size, delta: number) => void;
  passengerControl: React.ReactNode;
  car?: Car;
  cars?: Car[];
  assist: React.ReactNode;
  allowSeats: boolean;
  previewSeats: boolean;
  offerControl: React.ReactNode;
  seatBags?: Pick<Bags, "small" | "medium">;
  price?: string;
}) {
  const capacity = (id: Car["id"]) =>
    trunk(id, people, cars?.find((c) => c.id === id)?.bags);
  const preview = () => {
    if (
      !previewSeats ||
      people < 1 ||
      people > 13 ||
      bags.small + bags.medium + bags.large > 20
    )
      return;
    for (const id of ["SEDAN", "SUV", "HIACE"] as const) {
      const spec = cars?.find((c) => c.id === id);
      const available =
        (spec?.seats ?? { SEDAN: 4, SUV: 6, HIACE: 13 }[id]) - people;
      if (spec?.active === false || available < 0) continue;
      const limit = capacity(id);
      if (fullness(limit, bags) <= 1) return;
      const plan = seatPlan(limit, available, bags);
      if (plan) return plan;
    }
  };
  const seatBags = quotedSeats ?? preview();
  const cargo = {
    ...bags,
    small: bags.small - (seatBags?.small ?? 0),
    medium: bags.medium - (seatBags?.medium ?? 0),
  };
  const points = cargo.small + 2 * cargo.medium + 3 * cargo.large;
  const best = (["SEDAN", "SUV", "HIACE"] as const).find((id) => {
    const spec = cars?.find((c) => c.id === id);
    return (
      spec?.active !== false &&
      people <= (spec?.seats ?? { SEDAN: 4, SUV: 6, HIACE: 13 }[id]) &&
      (id === "HIACE" || fullness(capacity(id), cargo) <= 1)
    );
  });
  const id = car?.id ?? best ?? "HIACE";

  const over = !best || bags.small + bags.medium + bags.large > 20;
  const rack = !over && id === "HIACE" && fullness(capacity(id), cargo) > 1;
  const vacant = (car?.seats ?? cars?.find(c=>c.id===id)?.seats ?? {SEDAN:4,SUV:6,HIACE:13}[id])-people;
  const remaining = allowSeats && vacant > 0
    ? remainingBags(capacity(id), bags, vacant)
    : remainingBags(capacity(id), cargo);
  const rackRoom = 20-bags.small-bags.medium-bags.large;
  const full = sizes.every(size=>remaining[size]===0);
  const names = ar
    ? ["صغيرة", "متوسطة", "كبيرة"]
    : ["Small", "Medium", "Large"];
  const capacityRow = (label:string, values:Bags, alternatives=false) => <tr>
    <th scope="row">{label}</th>
    {sizes.map((size,index)=><Fragment key={size}>
      <td className={alternatives ? "rb-room-option" : undefined}>
        {alternatives && <span className="rb-room-size">{names[index]}</span>}
        <b key={values[size]} data-full={!values[size]}>{values[size]}</b>
      </td>
      {alternatives && index < sizes.length-1 && <td className="rb-room-or">{ar ? "أو" : "or"}</td>}
    </Fragment>)}
  </tr>;
  return (
    <div className="rb">
      <div className="rb-road">
        <div className="rb-head" aria-live="polite">
          <strong key={id}>
            {over
              ? ar
                ? "نحتاج أكثر من سيارة"
                : "Multiple cars needed"
              : models[id][ar ? "ar" : "en"]}
          </strong>
          <span key={`fare-${price ?? id}`} dir="ltr">
            {over ? "—" : (price ?? id)}
          </span>
        </div>
        <Cabin
          id={id}
          rack={rack}
          people={people}
          bags={cargo}
          seatBags={seatBags}
        />
        <div className="rb-stats">
          <span>
            {ar ? "الركاب" : "Seats"}{" "}
            <b dir="ltr">
              {people} / {car?.seats ?? { SEDAN: 4, SUV: 6, HIACE: 13 }[id]}
            </b>
          </span>
          <span>
            {rack
              ? ar
                ? "شبكة سقف +500 ج.م"
                : "Roof rack +500 EGP"
              : ar
                ? "مساحة الحقائب"
                : "Boot space"}
          </span>
          <div className="rb-meter">
            <i
              style={{
                width:
                  Math.min(
                    100,
                    100 * (rack ? points / 60 : fullness(capacity(id), cargo)),
                  ) + "%",
              }}
            />
          </div>
        </div>
      </div>
      <div className="rb-body">
        {passengerControl}
        <div className="rb-free">
          <svg
            width="22"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden
          >
            <rect x="4" y="5" width="16" height="17" rx="5" />
            <path d="M9 5V3h6v2m-7 6h8m-8 9v-5h8v5" />
          </svg>
          {ar
            ? "شنطة ظهر شخصية مجانية لكل راكب"
            : "One free personal backpack per passenger"}
          <b key={people} dir="ltr">
            × {people}
          </b>
        </div>
        {offerControl}
        {!over && <div className="rb-room" aria-live="polite" aria-atomic="true">
          <table>
            <caption>{ar?"كم حقيبة إضافية تتسع لها السيارة؟":"How many more bags fit?"}</caption>

            <tbody>
              {capacityRow(ar ? "المتبقي" : "Remaining", remaining, true)}
              {rack && capacityRow(ar?"مع الشبكة":"With rack",{small:rackRoom,medium:rackRoom,large:rackRoom})}
            </tbody>
          </table>
          {full && !rack && <p>{id==="HIACE" ? ar?"إضافة حقيبة تتطلب شبكة سقف (+500 ج.م).":"Another bag requires a roof rack (+500 EGP)." : ar?"إضافة حقيبة تتطلب سيارة أكبر.":"Another bag requires a larger car."}</p>}
        </div>}
        <div className="rb-bags">
          {sizes.map((size, i) => (
            <div key={size}>
              <svg
                width="40"
                height="42"
                viewBox="-20 -20 40 42"
                color="#234560"
                aria-hidden
              >
                <g transform={`scale(${0.76 + i * 0.14})`}>
                  <Suitcase size={size} />
                </g>
              </svg>
              <strong>{names[i]}</strong>
              <div dir="ltr">
                {[-1, 1].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    disabled={
                      delta < 0
                        ? !bags[size]
                        : bags.small + bags.medium + bags.large >= 21
                    }
                    aria-label={
                      (delta > 0
                        ? ar
                          ? "زيادة "
                          : "Add "
                        : ar
                          ? "تقليل "
                          : "Remove ") +
                      names[i] +
                      (ar ? "" : " bag")
                    }
                    onClick={() => onBag(size, delta)}
                  >
                    {delta > 0 ? "+" : "−"}
                  </button>
                ))}
                <output key={bags[size]}>{bags[size]}</output>
              </div>
            </div>
          ))}
        </div>
        <p>
          {ar
            ? "احسب حقائب السفر فقط. أضف أي شنطة ظهر إضافية كحقيبة صغيرة."
            : "Count travel bags only. Add any extra backpacks as small bags."}
        </p>
        {over && assist}
      </div>
    </div>
  );
}
