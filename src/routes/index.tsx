import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Lightbulb, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { PlanView } from "@/components/PlanView";
import { CATEGORY_LABELS, CROPS, type CropCategory } from "@/lib/crops";
import { PERENNIALS } from "@/lib/perennials";
import {
  buildPlan,
  type Climate,
  type Experience,
  type GardenPlan,
  type Hemisphere,
  type PlannerInput,
} from "@/lib/plan";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Seed to Feast — a year of growing, planned for your garden" },
      {
        name: "description",
        content:
          "Tell us your space, tastes, location and experience and get crops, seed quantities, bed-building instructions and a week-by-week growing calendar.",
      },
      { property: "og:title", content: "Seed to Feast — your kitchen garden, planned" },
      {
        property: "og:description",
        content:
          "Crops, seed quantities, bed preparation, a season-by-season planting plan and week-by-week jobs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const STEPS = ["Tastes", "Space", "Place", "You"] as const;

const SITE_URL = "https://celticpermaculture.ie/";

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-sm transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-secondary"
      }`}
    >
      {children}
    </button>
  );
}

function Index() {
  const [step, setStep] = useState(0);
  const [plan, setPlan] = useState<GardenPlan | null>(null);

  const [categories, setCategories] = useState<CropCategory[]>([
    "leafy",
    "root",
    "fruiting",
    "legume",
    "herb",
  ]);
  const [dislikes, setDislikes] = useState<string[]>([]);
  const [spaceM2, setSpaceM2] = useState(20);
  const [greenhouse, setGreenhouse] = useState(false);
  const [greenhouseM2, setGreenhouseM2] = useState(6);
  const [locationName, setLocationName] = useState("");
  const [hemisphere, setHemisphere] = useState<Hemisphere>("north");
  const [climate, setClimate] = useState<Climate>("temperate");
  const [experience, setExperience] = useState<Experience>("none");
  const [household, setHousehold] = useState(2);
  const [raisedPct, setRaisedPct] = useState(60);
  const [bedWidthCm, setBedWidthCm] = useState(75);


  // ~10 m² of plot and ~2 m² of greenhouse per person
  const recPlot = Math.min(200, household * 10);
  const recGreenhouse = Math.min(40, Math.max(2, household * 2));
  const applyRecommendation = () => {
    setSpaceM2(recPlot);
    setGreenhouseM2(recGreenhouse);
  };
  const changeHousehold = (n: number) => {
    setHousehold(n);
    setSpaceM2(Math.min(200, n * 10));
    setGreenhouseM2(Math.min(40, Math.max(2, n * 2)));
  };


  const toggle = <T,>(list: T[], value: T, set: (v: T[]) => void) =>
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const generate = () => {
    const input: PlannerInput = {
      categories,
      dislikes,
      spaceM2,
      hemisphere,
      climate,
      locationName,
      greenhouse,
      greenhouseM2,
      experience,
      household,
      raisedBedPercent: raisedPct,
      bedWidthCm,

    };
    setPlan(buildPlan(input, new Date().getUTCFullYear()));
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  };

  if (plan) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <PlanView plan={plan} onRestart={() => setPlan(null)} />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-10 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-primary">
          <Sprout className="h-3.5 w-3.5" /> Seed to Feast
        </span>
        <h1 className="mt-4 text-4xl sm:text-5xl">Grow a year's worth of food</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Four quick questions and you'll get your crop list, how much seed to buy, how to build the
          beds, and what to do every week from first sowing to last harvest.
        </p>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Completely free to use, no ads, no tracking, complete anonymity. Provided by{" "}
          <a
            href={SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            https://celticpermaculture.ie/
          </a>{" "}
          so you can grow food for yourself, your family, and your community.
        </p>
      </div>

      <div className="paper rounded-xl p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex flex-1 flex-col gap-1.5">
              <div
                className={`h-1 rounded-full ${i <= step ? "bg-primary" : "bg-border"}`}
                aria-hidden
              />
              <span
                className={`text-xs ${i === step ? "text-primary" : "text-muted-foreground"}`}
              >
                {s}
              </span>
            </div>
          ))}
        </div>

        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl">What do you actually like eating?</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Pick the groups worth the space in your kitchen.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(Object.keys(CATEGORY_LABELS) as CropCategory[]).map((c) => (
                  <Chip
                    key={c}
                    active={categories.includes(c)}
                    onClick={() => toggle(categories, c, setCategories)}
                  >
                    {CATEGORY_LABELS[c]}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-lg">Anything you'd rather not grow?</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {CROPS.filter((c) => categories.includes(c.category)).map((c) => (
                  <Chip
                    key={c.id}
                    active={dislikes.includes(c.id)}
                    onClick={() => toggle(dislikes, c.id, setDislikes)}
                  >
                    {dislikes.includes(c.id) ? "✕ " : ""}
                    {c.name}
                  </Chip>
                ))}
                {categories.includes("perennial") &&
                  PERENNIALS.map((p) => (
                    <Chip
                      key={p.id}
                      active={dislikes.includes(p.id)}
                      onClick={() => toggle(dislikes, p.id, setDislikes)}
                    >
                      {dislikes.includes(p.id) ? "✕ " : ""}
                      {p.name}
                    </Chip>
                  ))}
              </div>
            </div>
            <div>
              <h3 className="text-lg">How many people are you feeding?</h3>
              <div className="mt-3 flex items-center gap-4">
                <Slider
                  aria-label="Number of people to feed"
                  value={[household]}
                  min={1}
                  max={8}
                  step={1}
                  onValueChange={(v) => changeHousehold(v[0] ?? 2)}
                  className="flex-1"
                />
                <span className="w-16 text-right font-display text-2xl">
                  {household === 8 ? "8+" : household}
                </span>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-8">
            <div className="rounded-lg border border-primary/40 bg-secondary/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-start gap-2 text-sm">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>
                    Recommended for {household} {household === 1 ? "person" : "people"}:{" "}
                    <strong>~{recPlot} m² plot</strong> and <strong>~{recGreenhouse} m² greenhouse</strong>
                  </span>
                </p>
                <Button size="sm" variant="outline" onClick={applyRecommendation}>
                  Use recommendation
                </Button>
              </div>
            </div>
            <div>
              <h2 className="text-2xl">How much ground can you give it?</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Include paths — we'll set aside a quarter of it for walking room.
              </p>
              <div className="mt-6 flex items-center gap-4">
                <Slider
                  aria-label="Plot area in square metres"
                  value={[spaceM2]}
                  min={2}
                  max={200}
                  step={1}
                  onValueChange={(v) => setSpaceM2(v[0] ?? 20)}
                  className="flex-1"
                />
                <span className="w-24 text-right font-display text-2xl">{spaceM2} m²</span>
              </div>
            </div>
            <div className="rounded-lg border border-border/70 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label htmlFor="greenhouse" className="text-base">Greenhouse or polytunnel?</Label>
                  <p className="text-sm text-muted-foreground">
                    Unlocks winter salads, chillies and much earlier sowings.
                  </p>
                </div>
                <Switch id="greenhouse" checked={greenhouse} onCheckedChange={setGreenhouse} />
              </div>
              {greenhouse && (
                <div className="mt-5 flex items-center gap-4">
                  <Slider
                    aria-label="Greenhouse area in square metres"
                    value={[greenhouseM2]}
                    min={2}
                    max={40}
                    step={1}
                    onValueChange={(v) => setGreenhouseM2(v[0] ?? 6)}
                    className="flex-1"
                  />
                  <span className="w-24 text-right font-display text-xl">{greenhouseM2} m²</span>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl">Where are you growing?</h2>
              <Label htmlFor="loc" className="mt-4 block">
                Town or area
              </Label>
              <Input
                id="loc"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g. Galway"
                className="mt-2"
                maxLength={60}
              />
            </div>
            <div>
              <Label id="hemisphere-label" className="block">Half of the world</Label>
              <div role="group" aria-labelledby="hemisphere-label" className="mt-2 flex flex-wrap gap-2">
                {(["north", "south"] as Hemisphere[]).map((h) => (
                  <Chip key={h} active={hemisphere === h} onClick={() => setHemisphere(h)}>
                    {h === "north" ? "Northern hemisphere" : "Southern hemisphere"}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <Label id="climate-label" className="block">Your climate</Label>
              <div role="group" aria-labelledby="climate-label" className="mt-2 flex flex-wrap gap-2">
                {(
                  [
                    ["cool", "Cool — late springs, frost into May"],
                    ["temperate", "Temperate — mild, four clear seasons"],
                    ["warm", "Warm — early springs, hot summers"],
                  ] as [Climate, string][]
                ).map(([value, label]) => (
                  <Chip key={value} active={climate === value} onClick={() => setClimate(value)}>
                    {label}
                  </Chip>
                ))}
              </div>
            </div>
            <div>
              <Label className="block">Raised beds or in-ground?</Label>
              <p className="mt-1 text-sm text-muted-foreground">
                Raised beds warm up earlier and drain better; in-ground beds are quicker and cheaper
                to set up. Slide to mix the two.
              </p>
              <div className="mt-4 flex items-center gap-4">
                <span className="w-20 text-xs text-muted-foreground">Raised</span>
                <Slider
                  aria-label="Percentage of raised beds"
                  value={[raisedPct]}
                  min={0}
                  max={100}
                  step={5}
                  onValueChange={(v) => setRaisedPct(v[0] ?? 60)}
                  className="flex-1"
                />
                <span className="w-20 text-right text-xs text-muted-foreground">In-ground</span>
              </div>
              <p className="mt-2 text-sm">
                <span className="font-display text-xl">{raisedPct}%</span> raised beds ·{" "}
                <span className="font-display text-xl">{100 - raisedPct}%</span> in-ground
              </p>
            </div>
            <div>
              <Label className="block">How wide should the beds be?</Label>
              <p className="mt-1 text-sm text-muted-foreground">
                Narrow beds you can reach the middle of while standing on the path; wide beds hold
                more soil and crop more, but you tend them leaning in from both sides.
              </p>
              <div className="mt-4 flex items-center gap-4">
                <span className="w-16 text-xs text-muted-foreground">75 cm</span>
                <Slider
                  aria-label="Bed width in centimetres"
                  value={[bedWidthCm]}
                  min={75}
                  max={120}
                  step={5}
                  onValueChange={(v) => setBedWidthCm(v[0] ?? 75)}
                  className="flex-1"
                />
                <span className="w-16 text-right text-xs text-muted-foreground">1.2 m</span>
              </div>
              <p className="mt-2 text-sm">
                <span className="font-display text-xl">{bedWidthCm} cm</span> wide
                {bedWidthCm <= 90
                  ? " — reachable from the path, without stepping on the soil"
                  : " — tend it from both sides"}
              </p>
            </div>

          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 id="experience-label" className="text-2xl">How much growing have you done?</h2>
              <div role="group" aria-labelledby="experience-label" className="mt-3 flex flex-wrap gap-2">
                {(
                  [
                    ["none", "First time"],
                    ["some", "A season or two"],
                    ["confident", "Confident gardener"],
                  ] as [Experience, string][]
                ).map(([value, label]) => (
                  <Chip
                    key={value}
                    active={experience === value}
                    onClick={() => setExperience(value)}
                  >
                    {label}
                  </Chip>
                ))}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Beginners get the forgiving crops only; confident gardeners get the fussy ones too.
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            <ArrowLeft className="mr-1 h-4 w-4" /> Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button
              onClick={() => setStep((s) => s + 1)}
              disabled={step === 0 && categories.length === 0}
            >
              Next <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={generate}>
              Make my plan <Sprout className="ml-1 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}
