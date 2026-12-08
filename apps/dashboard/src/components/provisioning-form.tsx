"use client";

import { Database, Globe, Loader2, Server, ShieldCheck } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import formatPrice from "@/lib/currency";
import { cn } from "@/lib/utils";
import { ButtonGroup } from "./ui/button-group";
import { CheckboxCard } from "./ui/checkbox-card";
import { RadioChoiceCard } from "./ui/radio-choice-card";
import { RadioGroup } from "./ui/radio-group";

type Feature = {
  feature_name: string;
  value: string;
};

type Price = {
  id: string;
  amount: number;
  currency: string;
  interval: "month" | "year";
};

type Region = {
  id: string;
  name: string;
  country: string;
  continent: string;
  vultr?: { active: boolean; orderable: boolean };
  contabo?: { active: boolean; orderable: boolean };
};

// Mirrors the Go `Postgres` struct.
type PlanOption = {
  id: string;
  name: string;
  description: string;
  included: boolean;
  prices: Price[];
};

type AvailabilityOption = {
  name: string;
  description: string;
  included: boolean;
  prices: Price[];
};

// Mirrors the Go `Tier` struct returned by /api/v1/projects/plans.
type Plan = {
  id: string;
  name: string;
  display_name: string;
  description: string;
  features: Feature[];
  features_summary: string;
  postgres: PlanOption[];
  availability: AvailabilityOption[];
  prices: Price[];
  provider: string;
  regions: Region[];
};

type PlansResponse = {
  tiers: Plan[];
};

type Entitlement = {
  free_project_limit: number;
  free_projects_used: number;
  free_projects_remaining: number;
  eligible: boolean;
};

const SHARED_PLAN_ID = "shared_tier";

type PaymentInterval = Price["interval"];

type FormData = {
  branch_name: string;
};

interface ProvisioningFormProps {
  mode: "project" | "branch";
  projectId?: string;
  projectName?: string;
}

function SummaryRow({
  label,
  value,
  muted = false,
}: {
  label: string;
  value: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <div className="grid grid-cols-4">
      <span
        className={cn(
          "text-sm font-medium col-span-2",
          muted && "text-muted-foreground",
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          "text-sm font-medium text-end col-span-2",
          muted && "text-muted-foreground",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function priceFor(
  option: PlanOption | undefined,
  interval: PaymentInterval,
): Price | undefined {
  return option?.prices.find((p) => p.interval === interval);
}

function OptionPriceLabel({
  option,
  interval,
}: {
  option: PlanOption;
  interval: PaymentInterval;
}) {
  if (option.included) {
    return <span className="text-sm">Included</span>;
  }
  const price = priceFor(option, interval);
  if (!price) return null;
  return (
    <span className="text-sm">
      +{formatPrice(price.amount)} / {price.interval}
    </span>
  );
}

interface OptionGroupProps {
  idPrefix: string;
  options: PlanOption[];
  value: string;
  onChange: (id: string) => void;
  interval: PaymentInterval;
}

function OptionGroup({
  idPrefix,
  options,
  value,
  onChange,
  interval,
}: OptionGroupProps) {
  return (
    <RadioGroup
      value={value}
      onValueChange={onChange}
      className="flex flex-col gap-2"
    >
      {options.map((option) => (
        <RadioChoiceCard
          key={option.id}
          id={`${idPrefix}-${option.id}`}
          value={option.id}
          title={
            <div className="flex justify-between w-full">
              <span className="text-sm">{option.name}</span>
              <OptionPriceLabel option={option} interval={interval} />
            </div>
          }
        >
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">
              {option.description}
            </span>
          </div>
        </RadioChoiceCard>
      ))}
    </RadioGroup>
  );
}

function defaultPostgres(plan: Plan): string {
  return (
    plan.postgres.find((o) => o.included)?.id ?? plan.postgres[0]?.id ?? ""
  );
}

export function ProvisioningForm({
  mode,
  projectId,
  projectName,
}: ProvisioningFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [plans, setPlans] = React.useState<Plan[]>([]);
  const [entitlement, setEntitlement] = React.useState<Entitlement | null>(
    null,
  );
  const [paymentInterval, setPaymentInterval] =
    React.useState<PaymentInterval>("month");

  const isBranchMode = mode === "branch";

  const [formData, setFormData] = React.useState<FormData>({
    branch_name: "",
  });

  const name = searchParams.get("name") ?? "";
  const tierId = searchParams.get("tier") ?? "";
  const regionId = searchParams.get("region") ?? "";
  const postgresId = searchParams.get("postgres") ?? "";
  const availabilitySelected = searchParams.get("availability") === "true";

  const setQuery = React.useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(updates)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        query ? `${pathname}?${query}` : pathname,
      );
    },
    [pathname],
  );

  const managed_hosting_url = process.env.NEXT_PUBLIC_MANAGED_HOSTING_API_URL;
  if (!managed_hosting_url) {
    throw new Error("Must set NEXT_PUBLIC_MANAGED_HOSTING_API_URL");
  }

  React.useEffect(() => {
    async function fetchPlans() {
      try {
        const res = await fetch(
          `${managed_hosting_url}/api/v1/projects/plans`,
          { credentials: "include" },
        );
        if (!res.ok) throw new Error("Failed to fetch plans");
        const data: PlansResponse = await res.json();

        // Go serializes nil slices as null, so normalize them here.
        const tiers = (data.tiers ?? []).map((t) => ({
          ...t,
          features: t.features ?? [],
          postgres: t.postgres ?? [],
          availability: t.availability ?? [],
          regions: t.regions ?? [],
        }));
        setPlans(tiers);
      } catch (e) {
        toast.error(
          `Failed to load plans${e instanceof Error ? `: ${e.message}` : ""}`,
        );
      } finally {
        setLoading(false);
      }
    }
    fetchPlans();
  }, [managed_hosting_url]);

  React.useEffect(() => {
    if (isBranchMode) return;

    async function fetchEntitlement() {
      try {
        const res = await fetch(
          `${managed_hosting_url}/api/v1/projects/entitlements`,
          { credentials: "include" },
        );
        if (!res.ok) return;
        setEntitlement(await res.json());
      } catch {
        setEntitlement(null);
      }
    }

    fetchEntitlement();
  }, [isBranchMode, managed_hosting_url]);

  React.useEffect(() => {
    if (plans.length === 0) return;

    const plan = plans.find((p) => p.id === tierId) ?? plans[0];
    const updates: Record<string, string | null> = {};

    if (plan.id !== tierId) {
      updates.tier = plan.id;
    }

    const region = plan.regions.some((r) => r.id === regionId)
      ? regionId
      : (plan.regions[0]?.id ?? "");
    if (region !== regionId) {
      updates.region = region || null;
    }

    const postgres = plan.postgres.some((o) => o.id === postgresId)
      ? postgresId
      : defaultPostgres(plan);
    if (postgres !== postgresId) {
      updates.postgres = postgres || null;
    }

    if (Object.keys(updates).length > 0) {
      setQuery(updates);
    }
  }, [plans, tierId, regionId, postgresId, setQuery]);

  const selectedPlan = React.useMemo(
    () => plans.find((p) => p.id === tierId) ?? null,
    [plans, tierId],
  );

  const _selectedPrice = React.useMemo(
    () =>
      selectedPlan?.prices.find((p) => p.interval === paymentInterval) ?? null,
    [selectedPlan, paymentInterval],
  );

  const availableRegions = React.useMemo(
    () => selectedPlan?.regions ?? [],
    [selectedPlan],
  );

  const postgresOptions = selectedPlan?.postgres ?? [];

  const selectedPostgres = postgresOptions.find((o) => o.id === postgresId);

  const selectedRegion = availableRegions.find((r) => r.id === regionId);

  const freeProjectsRemaining = entitlement?.free_projects_remaining ?? 0;
  const freeSharedEligible =
    !isBranchMode &&
    entitlement?.eligible === true &&
    freeProjectsRemaining > 0;
  const freeSharedSelected =
    freeSharedEligible && selectedPlan?.id === SHARED_PLAN_ID;

  // Plan price + selected add-ons, for a given interval.
  const totalFor = React.useCallback(
    (interval: PaymentInterval): number | null => {
      if (freeSharedEligible && selectedPlan?.id === SHARED_PLAN_ID) {
        return 0;
      }
      const base = selectedPlan?.prices.find((p) => p.interval === interval);
      if (!base) return null;
      return base.amount + (priceFor(selectedPostgres, interval)?.amount ?? 0);
    },
    [freeSharedEligible, selectedPlan, selectedPostgres],
  );

  const totalPrice = totalFor(paymentInterval);
  const monthlyTotal = totalFor("month");

  const selectPlan = (plan: Plan) => {
    const region = plan.regions.some((r) => r.id === regionId)
      ? regionId
      : (plan.regions[0]?.id ?? "");
    setQuery({
      tier: plan.id,
      region: region || null,
      postgres: defaultPostgres(plan) || null,
      availability: null,
    });
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isBranchMode && !selectedPlan) return;
    setSubmitting(true);

    try {
      if (isBranchMode) {
        if (!projectId) throw new Error("Missing project id");
        const res = await fetch(
          `${managed_hosting_url}/api/v1/project_branches`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              project_id: projectId,
              branch_name: formData.branch_name,
            }),
            credentials: "include",
          },
        );
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || err.message || "Branch creation failed");
        }
        toast.success("Branch creation initiated!");
        router.push(`/projects/${projectId}/${formData.branch_name}/dashboard`);
      } else {
        if (!selectedPlan) return;
        if (!name.trim()) {
          throw new Error("Project name is required");
        }

        const res = await fetch(`${managed_hosting_url}/api/v1/projects`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            plan_id: selectedPlan.id,
            region: regionId,
            postgres_id: postgresId,
            interval: paymentInterval,
            success_url: `${window.location.origin}/projects/{project_id}/main/dashboard`,
            cancel_url: window.location.href,
          }),
          credentials: "include",
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(
            err.error || err.message || "Project creation failed",
          );
        }
        const { redirect_url } = await res.json();
        router.push(redirect_url);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-100 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 md:grid-cols-3 gap-4"
    >
      <div className="col-span-2 space-y-8">
        <div className="space-y-2 ">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            <h3 className="text-base font-medium">Details</h3>
          </div>

          <div className="grid gap-2 md:grid-cols-2">
            {isBranchMode ? (
              <div className="space-y-2">
                <Label htmlFor="branch_name">Branch Name</Label>
                <Input
                  id="branch_name"
                  placeholder="feature-branch"
                  value={formData.branch_name}
                  onChange={(e) =>
                    setFormData({ ...formData, branch_name: e.target.value })
                  }
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Parent project: {projectName}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="name">Project Name</Label>
                <Input
                  id="name"
                  placeholder="my-awesome-app"
                  value={name}
                  onChange={(e) => setQuery({ name: e.target.value || null })}
                  required
                />
              </div>
            )}
          </div>
        </div>

        {!isBranchMode && (
          <>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                <h3 className="text-base font-medium">Tier</h3>
              </div>
          {freeSharedEligible && (
            <p className="text-xs text-muted-foreground">
              {freeProjectsRemaining} free Shared{" "}
              {freeProjectsRemaining === 1 ? "project" : "projects"} remaining
              on this account.
            </p>
          )}

          <RadioGroup
            value={tierId}
            onValueChange={(planId) => {
              const plan = plans.find((p) => p.id === planId);
              if (plan) selectPlan(plan);
            }}
            className="grid grid-cols-1 md:grid-cols-2 gap-2"
          >
            {plans.map((plan) => {
              const price = plan.prices.find(
                (p) => p.interval === paymentInterval,
              );
              const isFreeShared =
                freeSharedEligible && plan.id === SHARED_PLAN_ID;
              return (
                <RadioChoiceCard
                  key={plan.id}
                  id={`plan-${plan.id}`}
                  value={plan.id}
                  title={
                    <div className="flex justify-between w-full">
                      <span className="flex items-center gap-2 text-sm">
                        {plan.display_name}
                        {isFreeShared && (
                          <Badge variant="secondary">Free</Badge>
                        )}
                      </span>
                      {isFreeShared ? (
                        <span className="text-sm">
                          {formatPrice(0)} / {paymentInterval}
                        </span>
                      ) : (
                        price && (
                          <span className="text-sm">
                            {formatPrice(price.amount)} / {price.interval}
                          </span>
                        )
                      )}
                    </div>
                  }
                >
                  <div className="flex flex-col">
                    {/* <span className="text-xs text-muted-foreground mt-1">
                      {plan.description}
                    </span> */}
                    <span className="text-xs text-muted-foreground mt-1">
                      {plan.features_summary}
                    </span>

                    {/* <div className="flex flex-col gap-2 text-sm mt-3">
                      {plan.features.map((feature) => (
                        <div
                          key={feature.feature_name}
                          className="flex justify-between gap-2"
                        >
                          <span className="text-muted-foreground">
                            {feature.feature_name}
                          </span>
                          <span className="font-medium">{feature.value}</span>
                        </div>
                      ))}
                    </div> */}
                  </div>
                </RadioChoiceCard>
              );
            })}
          </RadioGroup>
        </div>

        {/* REGION */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            <h3 className="text-base font-medium">Region</h3>
          </div>

          <RadioGroup
            value={regionId}
            onValueChange={(value) => setQuery({ region: value || null })}
            className="grid grid-cols-1 md:grid-cols-2 gap-2"
          >
            {availableRegions.map((region) => (
              <RadioChoiceCard
                key={region.id}
                id={region.id}
                title={region.name}
                description={region.country}
              />
            ))}
          </RadioGroup>
        </div>

        {/* POSTGRES */}
        {postgresOptions.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              <h3 className="text-base font-medium">Postgres</h3>
            </div>

            <OptionGroup
              idPrefix="postgres"
              options={postgresOptions}
              value={postgresId}
              onChange={(id) => setQuery({ postgres: id || null })}
              interval={paymentInterval}
            />
          </div>
        )}

        {/* AVAILABILITY */}
        {(selectedPlan?.availability?.length ?? 0) > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="text-base font-medium">Availability</h3>
            </div>

            <CheckboxCard
              size="md"
              id="availability-coming-soon"
              title={
                <div className="flex justify-between w-full">
                  <span className="text-sm">High availability</span>
                  <span className="text-xs text-muted-foreground">
                    Coming soon
                  </span>
                </div>
              }
              description="Managed failover and automatic recovery are not available yet."
              checked={availabilitySelected}
              disabled
            />
          </div>
        )}
          </>
        )}
      </div>
      {/* Summary */}
      <div className="md:sticky md:top-4 md:self-start">
        <Card>
          <CardHeader>
            <CardTitle>
              <div className="grid grid-cols-4">
                <span className="text-sm font-medium col-span-2">Summary</span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="gap-4 flex flex-col">
            <Separator />

            <div className="flex flex-col gap-2">
              <SummaryRow
                label="Tier"
                value={selectedPlan?.display_name ?? "-"}
              />
              {freeSharedSelected && (
                <SummaryRow
                  label="Billing"
                  value={`Free (${freeProjectsRemaining} remaining)`}
                />
              )}

              <SummaryRow
                label="Region"
                value={
                  selectedRegion
                    ? `${selectedRegion.name}, ${selectedRegion.country}`
                    : "-"
                }
              />
              {postgresOptions.length > 0 && (
                <SummaryRow
                  label="Postgres"
                  value={selectedPostgres?.name ?? "-"}
                />
              )}
            </div>
            <Separator />

            <div className="grid grid-cols-4">
              <span className="col-span-2 text-sm">Estimated cost</span>
              <div className="col-span-2 flex justify-end gap-2">
                {paymentInterval === "year" && monthlyTotal !== null && (
                  <span className="text-sm line-through text-muted-foreground">
                    {formatPrice(monthlyTotal * 12)}
                  </span>
                )}
                <span className="text-sm font-medium text-end ">
                  {totalPrice !== null ? formatPrice(totalPrice) : "-"}
                </span>
              </div>
            </div>
            <div className="flex justify-end">
              <ButtonGroup>
                <Button
                  type="button"
                  variant={paymentInterval === "month" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPaymentInterval("month")}
                >
                  Monthly
                </Button>
                <Button
                  type="button"
                  variant={paymentInterval === "year" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setPaymentInterval("year")}
                >
                  Yearly
                </Button>
              </ButtonGroup>
            </div>
            <div className="flex">
              <Button
                type="submit"
                disabled={
                  submitting ||
                  (!isBranchMode && (!tierId || !postgresId || !regionId))
                }
                size="lg"
                className="w-full"
              >
                {submitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isBranchMode ? "Create Branch" : "Create Project"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
