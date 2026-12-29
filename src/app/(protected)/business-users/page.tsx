"use client";

import React, { useMemo, useState } from "react";
import { Pencil, Plus, RefreshCw, X } from "lucide-react";
import {
  useBusinessUsersQuery,
  type BusinessUserRecord,
} from "@/hooks/api/users";
import { useAdmin } from "@/lib/store/admin-store";
import { T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/FormControls";
import { PageHeader, Panel, TitleLines } from "@/components/ui/Panel";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { NoteBanner } from "@/components/ui/StatusTag";
import {
  BusinessUserFormModal,
  getBusinessUserId,
} from "./BusinessUserFormModal";

export default function BusinessUsersPage() {
  const { t } = useAdmin();
  const { users, isLoading, isFetching, isError, error, refetch } =
    useBusinessUsersQuery();

  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<BusinessUserRecord | null>(
    null
  );

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const haystack = [
        u.firstName,
        u.lastName,
        u.email,
        u.companyName,
        u.phone,
        u.VAT_IDNumber,
        String(u.customerNumber ?? ""),
        u.address?.city,
        u.address?.province,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, users]);

  const openCreateModal = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const openEditModal = (user: BusinessUserRecord) => {
    setEditingUser(user);
    setModalOpen(true);
  };

  const errorText = useMemo(() => {
    if (!isError) return null;
    const data = error?.response?.data as
      | { message?: string | string[] }
      | undefined;
    if (Array.isArray(data?.message)) return data.message.join(" · ");
    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message;
    }
    return error?.message || t(T.failed);
  }, [error, isError, t]);

  return (
    <div>
      <PageHeader
        title={t(T.businessUsers)}
        action={
          <>
            <Button onClick={() => void refetch()} disabled={isFetching}>
              <RefreshCw size={18} />
              <span>{t(T.refresh)}</span>
            </Button>
            <Button variant="primary" onClick={openCreateModal}>
              <Plus size={18} />
              <span>{t(T.createBusinessUser)}</span>
            </Button>
          </>
        }
      />

      <Panel>
        <div className="mb-4 flex flex-wrap items-center gap-2.5">
          <TextInput
            name="search"
            className="flex-1 min-w-[200px]"
            aria-label={t(T.search)}
            placeholder={t(T.search)}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query ? (
            <Button
              variant="icon"
              aria-label={t(T.cancel)}
              title={t(T.cancel)}
              onClick={() => setQuery("")}
            >
              <X size={19} />
            </Button>
          ) : null}
        </div>

        {errorText ? (
          <div className="mb-4">
            <NoteBanner tone="red">{errorText}</NoteBanner>
          </div>
        ) : null}

        {isLoading ? (
          <div className="py-10 text-center text-[14px] text-muted">
            {t(T.loading)}
          </div>
        ) : (
          <ResponsiveTable
            caption={t(T.businessUsers)}
            headers={[
              t(T.customerNumber),
              t(T.companyName),
              t(T.fullName),
              t(T.email),
              t(T.phone),
              t(T.vatIdNumber),
              t(T.city),
              "",
            ]}
            emptyMessage={t(T.noResults)}
            rows={filteredUsers.map((u, idx) => [
              <bdi key="num" dir="ltr">
                {u.customerNumber ?? 0}
              </bdi>,
              <TitleLines
                key="co"
                title={u.companyName || "—"}
                sub={u.contactPerson || undefined}
              />,
              `${u.firstName || ""} ${u.lastName || ""}`.trim() || "—",
              <bdi key="em" dir="ltr">
                {u.email || "—"}
              </bdi>,
              <bdi key="ph" dir="ltr">
                {u.phone || "—"}
              </bdi>,
              <bdi key="vat" dir="ltr">
                {u.VAT_IDNumber || "—"}
              </bdi>,
              u.address?.city || u.address?.province || "—",
              <Button
                key={getBusinessUserId(u) ?? idx}
                size="sm"
                onClick={() => openEditModal(u)}
              >
                <Pencil size={15} />
                <span>{t(T.edit)}</span>
              </Button>,
            ])}
          />
        )}
      </Panel>

      <BusinessUserFormModal
        open={modalOpen}
        editingUser={editingUser}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
