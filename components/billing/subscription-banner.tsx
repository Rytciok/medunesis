import { Alert } from "@/components/ui/alert";
import { Subscription } from "@/lib/billing/types";
import { trialDaysLeft } from "@/services/billingService";

export function SubscriptionBanner({ subscription }: { subscription: Subscription | null }) {
  if (!subscription) {
    return <Alert>Pradėk 7 dienų nemokamą laikotarpį ir atrakink aviliams pritaikytas įžvalgas.</Alert>;
  }

  if (subscription.status === "cancelled") {
    return <Alert>Prenumerata atšaukta. Asmeninės įžvalgos nebėra aktyvios.</Alert>;
  }

  if (subscription.status === "trialing") {
    return (
      <Alert>
        Bandomasis laikotarpis aktyvus: liko {trialDaysLeft(subscription)} d. Vėliau 2,99 EUR per metus. Atšaukti galima bet kada.
      </Alert>
    );
  }

  return <Alert>Asmeninės įžvalgos aktyvios. Planas: 2,99 EUR per metus.</Alert>;
}
