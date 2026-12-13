"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { Field, Modal, buttonClass, inputClass } from "@/components/admin/ui";
import { CustomerInput, type CustomerInputValues } from "@/lib/validation";
import { useCreateCustomer, useUpdateCustomer } from "@/services/customer.services";
import { errorMessage } from "@/helper/errorMessage";
import type { Customer } from "@/types/billing.types";

const EMPTY: CustomerInputValues = { name: "", phone: "", email: "", address: "", pan: "", notes: "" };

/** Add a new customer, or edit one when `customer` is given. */
export default function CustomerFormDialog({
  open,
  onOpenChange,
  customer,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer | null;
  onSaved?: (customer: Customer) => void;
}) {
  const create = useCreateCustomer();
  const update = useUpdateCustomer(customer?._id ?? "");
  const form = useForm<CustomerInputValues>({ resolver: zodResolver(CustomerInput), defaultValues: EMPTY });
  const { errors } = form.formState;

  useEffect(() => {
    if (open) form.reset(customer ? { ...EMPTY, ...customer } : EMPTY);
  }, [open, customer, form]);

  const onSubmit = (data: CustomerInputValues) => {
    const mutation = customer ? update : create;
    mutation.mutate(data, {
      onSuccess: (saved) => {
        toast.success(customer ? "Customer updated" : "Customer added");
        onOpenChange(false);
        onSaved?.(saved);
      },
      onError: (e) => toast.error(errorMessage(e)),
    });
  };

  const busy = create.isPending || update.isPending;

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={customer ? "Edit customer" : "New customer"} wide>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Name" error={errors.name?.message} className="sm:col-span-2">
          <input {...form.register("name")} className={inputClass(!!errors.name)} autoFocus />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <input type="tel" {...form.register("phone")} className={inputClass(!!errors.phone)} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input type="email" {...form.register("email")} className={inputClass(!!errors.email)} />
        </Field>
        <Field label="Address" error={errors.address?.message}>
          <input {...form.register("address")} className={inputClass(!!errors.address)} />
        </Field>
        <Field label="PAN / VAT no." error={errors.pan?.message} hint="For business customers">
          <input {...form.register("pan")} className={inputClass(!!errors.pan)} />
        </Field>
        <Field label="Notes" error={errors.notes?.message} className="sm:col-span-2">
          <textarea rows={2} {...form.register("notes")} className={inputClass(!!errors.notes)} />
        </Field>
        <div className="sm:col-span-2 flex justify-end gap-2">
          <button type="button" className={buttonClass.secondary} onClick={() => onOpenChange(false)}>
            Cancel
          </button>
          <button type="submit" disabled={busy} className={buttonClass.primary}>
            {busy ? "Saving…" : "Save customer"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
