import "server-only";
import { getServerEnv } from "@/config/server-env";
import { sendEmail } from "@/lib/email/send";
import { renderNotificationEmail } from "@/lib/email/templates";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { MaintenanceDeps } from "./maintenance";
import { formatLeadRef } from "./options";
import { buildEmailBrand, buildEmailData } from "./service";
import type { CallSlot, Occupancy, PropertyType, Timeline } from "./schema";

interface StoredLead {
  id: string;
  ref_number: number;
  created_at: string;
  project_type: string;
  postal_code: string;
  property_type: PropertyType;
  occupancy: Occupancy;
  timeline: Timeline;
  description: string | null;
  full_name: string;
  phone: string;
  email: string;
  call_slot: CallSlot | null;
  utm: Record<string, string>;
  landing_path: string | null;
  referrer: string | null;
}

function assertOk(error: { message: string } | null): void {
  if (error) throw new Error(`Supabase : ${error.message}`);
}

/** Dépendances réelles de `runMaintenance` : Supabase (service_role) et Resend. */
export function createMaintenanceDeps(): MaintenanceDeps<StoredLead> {
  const serverEnv = getServerEnv();
  const supabase = getSupabaseAdmin();

  return {
    findUnnotified: async (createdBefore, limit) => {
      const { data, error } = await supabase
        .from("leads")
        .select(
          "id, ref_number, created_at, project_type, postal_code, property_type, occupancy, timeline, description, full_name, phone, email, call_slot, utm, landing_path, referrer",
        )
        .is("notification_email_sent_at", null)
        .neq("status", "spam")
        .lt("created_at", createdBefore.toISOString())
        .order("created_at", { ascending: true })
        .limit(limit)
        .returns<StoredLead[]>();
      assertOk(error);
      return data ?? [];
    },

    notify: async (lead) => {
      const data = buildEmailData(formatLeadRef(lead.ref_number, lead.created_at), {
        projectType: lead.project_type,
        postalCode: lead.postal_code,
        propertyType: lead.property_type,
        occupancy: lead.occupancy,
        timeline: lead.timeline,
        description: lead.description ?? "",
        fullName: lead.full_name,
        phone: lead.phone,
        email: lead.email,
        callSlot: lead.call_slot ?? undefined,
        utm: lead.utm,
        landingPath: lead.landing_path ?? undefined,
        referrer: lead.referrer ?? undefined,
      });
      await sendEmail(
        serverEnv.LEADS_NOTIFICATION_EMAIL,
        renderNotificationEmail(buildEmailBrand(), data),
      );
    },

    markNotified: async (leadId, at) => {
      const { error } = await supabase
        .from("leads")
        .update({ notification_email_sent_at: at.toISOString() })
        .eq("id", leadId);
      assertOk(error);
    },

    recordEvent: async (leadId, type, data) => {
      const { error } = await supabase.from("lead_events").insert({ lead_id: leadId, type, data });
      assertOk(error);
    },

    deleteLeadsInactiveSince: async (before) => {
      const { count, error } = await supabase
        .from("leads")
        .delete({ count: "exact" })
        .lt("updated_at", before.toISOString());
      assertOk(error);
      return count ?? 0;
    },

    deleteAttemptsBefore: async (before) => {
      const { error } = await supabase
        .from("submission_attempts")
        .delete()
        .lt("created_at", before.toISOString());
      assertOk(error);
    },
  };
}
