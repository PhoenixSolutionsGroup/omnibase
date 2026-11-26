import { PricingTable } from "@omnibase/shadcn";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import React from "react";
import { CustomerPortalButton } from "./customer-portal-button";
import { getOmnibaseConfiguration } from "@/lib/server";
import {
  Product,
  V1PaymentsApi,
  V1StripeApi,
  V1TenantsSubscriptionsApi,
} from "@omnibase/core-js";

async function createCustomerPortal() {
  "use server";
  const config = await getOmnibaseConfiguration();
  const client = new V1PaymentsApi(config);

  const headersList = await headers();
  const host = headersList.get("host");
  const protocol = headersList.get("x-forwarded-proto");
  const currentUrl = `${protocol}://${host}`;

  const portal = await client.createCustomerPortal({
    createPortalRequest: {
      returnUrl: currentUrl,
    },
  });

  if (!portal.url) return;
  redirect(portal.url);
}

async function createCheckout(id: string) {
  "use server";
  const config = await getOmnibaseConfiguration();
  const client = new V1PaymentsApi(config);

  const headersList = await headers();
  const host = headersList.get("host");
  const protocol = headersList.get("x-forwarded-proto");
  const currentUrl = `${protocol}://${host}`;

  const checkout = await client.createCheckout({
    createCheckoutRequest: {
      lineItems: [{ priceId: id }],
      successUrl: `${currentUrl}/subscriptions?success=true`,
      cancelUrl: `${currentUrl}/subscriptions`,
      trialPeriodDays: 14,
      allowPromotionCodes: true,
    },
  });

  if (!checkout.url) return;
  redirect(checkout.url);
}

export default async function Page() {
  const config = await getOmnibaseConfiguration();
  const tenantClient = new V1TenantsSubscriptionsApi(config);
  const stripeClient = new V1StripeApi(config);

  const stripeConfig = await stripeClient.getStripeConfig();
  const products = stripeConfig.config.products ?? [];

  const subscriptions = await tenantClient.listTenantSubscriptions();

  let active_subscription_id = undefined;

  if (subscriptions && subscriptions.length > 0) {
    active_subscription_id = subscriptions[0].configPriceId;
  }

  return (
    <div className="my-8 mx-16">
      <h1 className="text-2xl font-bold">Subscriptions</h1>
      <p className="text-muted-foreground mt-1">Coming Soon</p>
    </div>
  );
}
