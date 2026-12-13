"use client";
import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Mail, Phone, Trash2 } from "react-feather";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { Badge, ConfirmButton, EmptyState, PageLoader, Switch, buttonClass } from "@/components/admin/ui";
import { DeleteContact, GetContacts, UpdateStatus } from "@/services/contact.services";
import { KEY } from "@/lib/Keys";
import { formatDateTime } from "@/lib/format";
import { errorMessage } from "@/helper/errorMessage";

interface MessageRow {
  _id: string;
  name: string;
  email: string;
  phonenumber?: string;
  message: string;
  checked: string;
  createdAt?: string;
}

/** Website contact-form inbox. */
const Message = () => {
  const { data, isLoading } = GetContacts();
  const { mutateAsync: remove } = DeleteContact();
  const { mutate: setStatus } = UpdateStatus();
  const queryClient = useQueryClient();
  const [unreadOnly, setUnreadOnly] = useState(false);

  const messages = useMemo(() => {
    const list = (data as unknown as MessageRow[]) ?? [];
    return unreadOnly ? list.filter((m) => m.checked !== "true") : list;
  }, [data, unreadOnly]);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: [KEY.Contact] });
    queryClient.invalidateQueries({ queryKey: [KEY.Dashboard] });
  };

  return (
    <div>
      <AdminPageHeader eyebrow="INBOX" title="Website messages" />
      <div className="mb-4">
        <Switch checked={unreadOnly} onChange={setUnreadOnly} label="Show unread only" />
      </div>
      {isLoading ? (
        <PageLoader />
      ) : messages.length === 0 ? (
        <EmptyState title={unreadOnly ? "No unread messages" : "No messages yet"} />
      ) : (
        <div className="flex flex-col gap-3">
          {messages.map((m) => {
            const read = m.checked === "true";
            return (
              <article key={m._id} className={`bg-white border border-border-light p-5 ${read ? "opacity-70" : "border-l-4 border-l-forest"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-extrabold text-ink">{m.name}</h2>
                      {!read && <Badge tone="green">New</Badge>}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm mt-1">
                      <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 text-forest hover:underline">
                        <Mail className="h-3.5 w-3.5" /> {m.email}
                      </a>
                      {m.phonenumber && (
                        <a href={`tel:${m.phonenumber}`} className="inline-flex items-center gap-1.5 text-forest hover:underline">
                          <Phone className="h-3.5 w-3.5" /> {m.phonenumber}
                        </a>
                      )}
                      {m.createdAt && <span className="text-body-muted">{formatDateTime(m.createdAt)}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className={buttonClass.small}
                      onClick={() =>
                        setStatus(
                          { id: m._id, checked: read ? "false" : "true" },
                          { onSuccess: refresh, onError: (e) => toast.error(errorMessage(e)) }
                        )
                      }
                    >
                      <Check className="h-3.5 w-3.5" /> {read ? "Mark unread" : "Mark read"}
                    </button>
                    <ConfirmButton
                      label={<Trash2 className="h-3.5 w-3.5" />}
                      title="Delete this message?"
                      description={`From ${m.name}. This cannot be undone.`}
                      onConfirm={async () => {
                        try {
                          await remove(m._id);
                          toast.success("Message deleted");
                          refresh();
                        } catch (e) {
                          toast.error(errorMessage(e));
                        }
                      }}
                    />
                  </div>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-ink">{m.message}</p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Message;
