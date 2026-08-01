"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import toast from "react-hot-toast";

const settingSections = [
  {
    title: "General",
    fields: [
      { key: "app_name", label: "Application Name", type: "text", value: "Nolan Car Importer" },
      { key: "contact_email", label: "Contact Email", type: "email", value: "info@nolanimporter.com" },
      { key: "contact_phone", label: "Contact Phone", type: "text", value: "+251 911 234 567" },
      { key: "address", label: "Business Address", type: "text", value: "Bole, Addis Ababa, Ethiopia" },
    ],
  },
  {
    title: "Reservation",
    fields: [
      { key: "reservation_expiry_hours", label: "Reservation Expiry (hours)", type: "number", value: "48" },
      { key: "max_active_reservations", label: "Max Active Reservations per User", type: "number", value: "3" },
    ],
  },
  {
    title: "Notifications",
    fields: [
      { key: "email_notifications", label: "Email Notifications", type: "checkbox", value: "true" },
      { key: "sms_notifications", label: "SMS Notifications", type: "checkbox", value: "true" },
      { key: "whatsapp_notifications", label: "WhatsApp Notifications", type: "checkbox", value: "false" },
    ],
  },
];

export default function AdminSettingsPage() {
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    toast.success("Settings saved successfully");
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage application configuration</p>
      </div>

      {settingSections.map(section => (
        <div key={section.title} className="rounded-2xl border bg-card p-6">
          <h2 className="font-semibold text-lg mb-5">{section.title}</h2>
          <div className="space-y-4">
            {section.fields.map(field => (
              <div key={field.key}>
                <label className="text-sm font-medium mb-1.5 block">{field.label}</label>
                {field.type === "checkbox" ? (
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked={field.value === "true"}
                      className="h-4 w-4 rounded border accent-primary"
                    />
                    <span className="text-sm text-muted-foreground">Enable</span>
                  </label>
                ) : (
                  <input
                    type={field.type}
                    defaultValue={field.value}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="flex justify-end">
        <Button onClick={handleSave} loading={saving} className="px-8">
          <Save className="mr-2 h-4 w-4" />Save Settings
        </Button>
      </div>
    </div>
  );
}
