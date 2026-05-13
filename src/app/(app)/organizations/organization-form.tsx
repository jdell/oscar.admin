"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Organization } from "@/lib/types";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  shortName: z.string().optional(),
  website: z.string().url().or(z.literal("")).optional(),
  businessEmail: z.string().email().or(z.literal("")).optional(),
  phoneNumber: z.string().optional(),
  industry: z.string().optional(),
  subscriptionTier: z.enum(["free", "starter", "professional", "enterprise"]),
  status: z.enum(["active", "inactive", "trial", "suspended"]),
  address1: z.string().optional(),
  address2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function OrganizationForm({
  organization,
}: {
  organization?: Organization;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: organization?.name ?? "",
      shortName: organization?.shortName ?? "",
      website: organization?.website ?? "",
      businessEmail: organization?.businessEmail ?? "",
      phoneNumber: organization?.phoneNumber ?? "",
      industry: organization?.industry ?? "",
      subscriptionTier: organization?.subscriptionTier ?? "starter",
      status: organization?.status ?? "trial",
      address1: organization?.address1 ?? "",
      address2: organization?.address2 ?? "",
      city: organization?.city ?? "",
      state: organization?.state ?? "",
      zipCode: organization?.zipCode ?? "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      const url = organization
        ? `/api/organizations/${organization.id}`
        : "/api/organizations";
      const method = organization ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.message ?? "Save failed");
        return;
      }
      toast.success(organization ? "Organization updated" : "Organization created");
      router.push("/organizations");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-2xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...form.register("name")} />
          {form.formState.errors.name && (
            <p className="text-xs text-destructive">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="shortName">Short name</Label>
          <Input id="shortName" {...form.register("shortName")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="industry">Industry</Label>
          <Input id="industry" {...form.register("industry")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            type="url"
            placeholder="https://"
            {...form.register("website")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="businessEmail">Business email</Label>
          <Input
            id="businessEmail"
            type="email"
            {...form.register("businessEmail")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phoneNumber">Phone</Label>
          <Input id="phoneNumber" {...form.register("phoneNumber")} />
        </div>
        <div className="space-y-2">
          <Label>Tier</Label>
          <Select
            value={form.watch("subscriptionTier")}
            onValueChange={(v) =>
              form.setValue(
                "subscriptionTier",
                v as FormValues["subscriptionTier"],
              )
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="free">Free</SelectItem>
              <SelectItem value="starter">Starter</SelectItem>
              <SelectItem value="professional">Professional</SelectItem>
              <SelectItem value="enterprise">Enterprise</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={form.watch("status")}
            onValueChange={(v) =>
              form.setValue("status", v as FormValues["status"])
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="trial">Trial</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="address1">Address line 1</Label>
          <Input id="address1" {...form.register("address1")} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="address2">Address line 2</Label>
          <Input id="address2" {...form.register("address2")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" {...form.register("city")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State</Label>
          <Input id="state" {...form.register("state")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="zipCode">ZIP</Label>
          <Input id="zipCode" {...form.register("zipCode")} />
        </div>
      </div>
      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={submitting}
          className="bg-indigo-600 hover:bg-indigo-700"
        >
          {submitting ? "Saving…" : organization ? "Update" : "Create"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
