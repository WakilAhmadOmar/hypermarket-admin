"use client";

import React, { useState } from "react";
import type { AxiosError } from "axios";
import {
  useCreateBusinessUserMutation,
  useUpdateBusinessUserMutation,
  type BusinessAddress,
  type BusinessUserRecord,
  type CreateBusinessUserPayload,
  type UpdateBusinessUserPayload,
} from "@/hooks/api/users";
import { useAdmin } from "@/lib/store/admin-store";
import { T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  CheckboxField,
  Field,
  FormError,
  TextInput,
} from "@/components/ui/FormControls";

function extractApiError(error: AxiosError, fallback: string): string {
  const data = error.response?.data as
    | { message?: string | string[]; error?: string }
    | undefined;
  if (Array.isArray(data?.message) && data.message.length > 0) {
    return data.message.join(" · ");
  }
  if (typeof data?.message === "string" && data.message.trim().length > 0) {
    return data.message;
  }
  if (typeof data?.error === "string" && data.error.trim().length > 0) {
    return data.error;
  }
  return fallback;
}

export function getBusinessUserId(user: BusinessUserRecord): string | undefined {
  return user.id ?? user._id ?? user.userId;
}

interface BusinessUserFormBodyProps {
  editingUser: BusinessUserRecord | null;
  onClose: () => void;
}

function createInitialAddress(
  addr?: Partial<BusinessAddress>
): BusinessAddress {
  return {
    country: addr?.country ?? "",
    state: addr?.state ?? "",
    province: addr?.province ?? "",
    city: addr?.city ?? "",
    district: addr?.district ?? "",
    neighborhood: addr?.neighborhood ?? "",
    landmark: addr?.landmark ?? "",
    postalCode: addr?.postalCode ?? "",
    street: addr?.street ?? "",
    houseNumber: addr?.houseNumber ?? "",
    recipientName: addr?.recipientName ?? "",
    phone: addr?.phone ?? "",
    addressRole: addr?.addressRole ?? "RECIPIENT_AFG",
    isDefault: Boolean(addr?.isDefault),
  };
}

function BusinessUserFormBody({
  editingUser,
  onClose,
}: BusinessUserFormBodyProps) {
  const { t, showToast } = useAdmin();
  const isEditing = editingUser !== null;

  const [firstName, setFirstName] = useState(editingUser?.firstName ?? "");
  const [lastName, setLastName] = useState(editingUser?.lastName ?? "");
  const [email, setEmail] = useState(editingUser?.email ?? "");
  const [password, setPassword] = useState("");
  const [customerNumber, setCustomerNumber] = useState(
    editingUser?.customerNumber !== undefined
      ? String(editingUser.customerNumber)
      : ""
  );
  const [companyName, setCompanyName] = useState(
    editingUser?.companyName ?? ""
  );
  const [contactPerson, setContactPerson] = useState(
    editingUser?.contactPerson ?? ""
  );
  const [phone, setPhone] = useState(editingUser?.phone ?? "");
  const [homePageShop, setHomePageShop] = useState(
    editingUser?.homePageShop ?? ""
  );
  const [vatIdNumber, setVatIdNumber] = useState(
    editingUser?.VAT_IDNumber ?? ""
  );
  const [purchasingAssociation, setPurchasingAssociation] = useState(
    editingUser?.purchesingAssociation ?? ""
  );
  const [wayOfFindCompany, setWayOfFindCompany] = useState(
    editingUser?.WayOfFindOurCompany ?? ""
  );
  const [address, setAddress] = useState<BusinessAddress>(() =>
    createInitialAddress(editingUser?.address)
  );
  const [error, setError] = useState<string | null>(null);

  const createMutation = useCreateBusinessUserMutation();
  const updateMutation = useUpdateBusinessUserMutation();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const updateAddressField = <K extends keyof BusinessAddress>(
    key: K,
    value: BusinessAddress[K]
  ) => {
    setAddress((prev) => ({ ...prev, [key]: value }));
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const parsedCustomerNumber = Number(customerNumber);
    if (!Number.isFinite(parsedCustomerNumber)) {
      setError(t(T.blocked));
      return;
    }

    const basePayload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      customerNumber: parsedCustomerNumber,
      companyName: companyName.trim(),
      address: {
        ...address,
        country: address.country.trim(),
        state: address.state.trim(),
        province: address.province.trim(),
        city: address.city.trim(),
        district: address.district.trim(),
        neighborhood: address.neighborhood.trim(),
        landmark: address.landmark.trim(),
        postalCode: address.postalCode.trim(),
        street: address.street.trim(),
        houseNumber: address.houseNumber.trim(),
        recipientName: address.recipientName.trim(),
        phone: address.phone.trim(),
        addressRole: address.addressRole.trim(),
      },
      contactPerson: contactPerson.trim(),
      phone: phone.trim(),
      homePageShop: homePageShop.trim(),
      VAT_IDNumber: vatIdNumber.trim(),
      purchesingAssociation: purchasingAssociation.trim(),
      WayOfFindOurCompany: wayOfFindCompany.trim(),
    };

    try {
      if (isEditing && editingUser) {
        const updatePayload: UpdateBusinessUserPayload = {
          ...basePayload,
          id: getBusinessUserId(editingUser),
          ...(password.trim() ? { password } : {}),
        };
        await updateMutation.mutateAsync(updatePayload);
      } else {
        const createPayload: CreateBusinessUserPayload = {
          ...basePayload,
          password,
        };
        await createMutation.mutateAsync(createPayload);
      }

      showToast(T.saved);
      onClose();
    } catch (err) {
      setError(extractApiError(err as AxiosError, t(T.failed)));
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-3">
        <h3 className="text-[14px] font-[700] text-pine">{t(T.accountInfo)}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={t(T.firstName)}>
            <TextInput
              name="firstName"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.lastName)}>
            <TextInput
              name="lastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.email)}>
            <TextInput
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </Field>
          <Field
            label={
              isEditing
                ? `${t(T.password)} (${t(T.optionalOnEdit)})`
                : t(T.password)
            }
          >
            <TextInput
              name="password"
              type="password"
              minLength={isEditing && password.length === 0 ? undefined : 6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!isEditing}
            />
          </Field>
          <Field label={t(T.customerNumber)}>
            <TextInput
              name="customerNumber"
              type="number"
              value={customerNumber}
              onChange={(e) => setCustomerNumber(e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.phone)}>
            <TextInput
              name="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.contactPerson)}>
            <TextInput
              name="contactPerson"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              required
            />
          </Field>
        </div>
      </div>

      <hr className="border-t border-line" />

      <div className="flex flex-col gap-3">
        <h3 className="text-[14px] font-[700] text-pine">{t(T.companyInfo)}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={t(T.companyName)}>
            <TextInput
              name="companyName"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.vatIdNumber)}>
            <TextInput
              name="VAT_IDNumber"
              value={vatIdNumber}
              onChange={(e) => setVatIdNumber(e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.homePageShop)}>
            <TextInput
              name="homePageShop"
              value={homePageShop}
              onChange={(e) => setHomePageShop(e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.purchasingAssociation)}>
            <TextInput
              name="purchesingAssociation"
              value={purchasingAssociation}
              onChange={(e) => setPurchasingAssociation(e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.wayOfFindCompany)}>
            <TextInput
              name="WayOfFindOurCompany"
              value={wayOfFindCompany}
              onChange={(e) => setWayOfFindCompany(e.target.value)}
              required
            />
          </Field>
        </div>
      </div>

      <hr className="border-t border-line" />

      <div className="flex flex-col gap-3">
        <h3 className="text-[14px] font-[700] text-pine">{t(T.addressInfo)}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label={t(T.country)}>
            <TextInput
              name="address.country"
              value={address.country}
              onChange={(e) => updateAddressField("country", e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.stateLabel)}>
            <TextInput
              name="address.state"
              value={address.state}
              onChange={(e) => updateAddressField("state", e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.province)}>
            <TextInput
              name="address.province"
              value={address.province}
              onChange={(e) => updateAddressField("province", e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.city)}>
            <TextInput
              name="address.city"
              value={address.city}
              onChange={(e) => updateAddressField("city", e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.district)}>
            <TextInput
              name="address.district"
              value={address.district}
              onChange={(e) => updateAddressField("district", e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.neighborhood)}>
            <TextInput
              name="address.neighborhood"
              value={address.neighborhood}
              onChange={(e) =>
                updateAddressField("neighborhood", e.target.value)
              }
              required
            />
          </Field>
          <Field label={t(T.street)}>
            <TextInput
              name="address.street"
              value={address.street}
              onChange={(e) => updateAddressField("street", e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.houseNumber)}>
            <TextInput
              name="address.houseNumber"
              value={address.houseNumber}
              onChange={(e) =>
                updateAddressField("houseNumber", e.target.value)
              }
              required
            />
          </Field>
          <Field label={t(T.landmark)}>
            <TextInput
              name="address.landmark"
              value={address.landmark}
              onChange={(e) => updateAddressField("landmark", e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.postalCode)}>
            <TextInput
              name="address.postalCode"
              value={address.postalCode}
              onChange={(e) => updateAddressField("postalCode", e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.recipientName)}>
            <TextInput
              name="address.recipientName"
              value={address.recipientName}
              onChange={(e) =>
                updateAddressField("recipientName", e.target.value)
              }
              required
            />
          </Field>
          <Field label={t(T.recipientPhone)}>
            <TextInput
              name="address.phone"
              type="tel"
              value={address.phone}
              onChange={(e) => updateAddressField("phone", e.target.value)}
              required
            />
          </Field>
          <Field label={t(T.addressRole)}>
            <TextInput
              name="address.addressRole"
              value={address.addressRole}
              onChange={(e) =>
                updateAddressField("addressRole", e.target.value)
              }
              required
            />
          </Field>
        </div>
        <CheckboxField
          name="address.isDefault"
          checked={address.isDefault}
          onChange={(checked) => updateAddressField("isDefault", checked)}
          label={t(T.defaultAddress)}
        />
      </div>

      <FormError message={error} />

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button
          type="submit"
          variant="primary"
          disabled={isPending}
          className="flex-1"
        >
          {isEditing ? t(T.save) : t(T.createBusinessUser)}
        </Button>
        <Button
          type="button"
          variant="clear"
          disabled={isPending}
          onClick={onClose}
        >
          {t(T.cancel)}
        </Button>
      </div>
    </form>
  );
}

export function BusinessUserFormModal({
  open,
  editingUser,
  onClose,
}: {
  open: boolean;
  editingUser: BusinessUserRecord | null;
  onClose: () => void;
}) {
  const { t } = useAdmin();
  const modalKey = editingUser
    ? getBusinessUserId(editingUser) ?? editingUser.email
    : "create";

  return (
    <Modal
      open={open}
      title={
        editingUser ? t(T.editBusinessUser) : t(T.createBusinessUser)
      }
      closeLabel={t(T.back)}
      onClose={onClose}
    >
      {open ? (
        <BusinessUserFormBody
          key={modalKey}
          editingUser={editingUser}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  );
}
