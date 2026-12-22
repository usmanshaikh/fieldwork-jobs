"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import styles from "@/styles/job-detail.module.scss";
import form from "@/styles/forms.module.scss";
import ui from "@/styles/ui.module.scss";
import { Button } from "./button";
import { fieldAttributes, FormField } from "./form-field";
import { Icon } from "./icon";

const applySchema = z.object({
  name: z.string().trim().min(1, "Enter your full name.").max(120, "Use 120 characters or fewer."),
  email: z.string().trim().pipe(z.email("Enter a valid email address.")),
  note: z.string().trim().max(1000, "Use 1,000 characters or fewer."),
});

/** Manages the Apply dialog and the job and application confirmation toasts. */
export function JobActions({ title, jobAdded }: { title: string; jobAdded: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const applyButton = useRef<HTMLButtonElement>(null);
  const attempt = useRef(0);
  const [notice, setNotice] = useState<{ message: string } | null>(
    jobAdded ? { message: "Job added" } : null,
  );
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof applySchema>, unknown, z.output<typeof applySchema>>({
    resolver: zodResolver(applySchema),
    defaultValues: { name: "", email: "", note: "" },
  });

  useEffect(() => {
    if (!jobAdded) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("added");
    window.history.replaceState(null, "", url);
  }, [jobAdded]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const openDialog = () => {
    dialog.current?.showModal();
    setFocus("name");
  };

  const onClose = () => {
    attempt.current += 1;
    reset();
    applyButton.current?.focus();
  };

  /** Simulates a submission in the browser and confirms it if the dialog is still open. */
  const submitApplication = async () => {
    const submission = ++attempt.current;
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    if (submission !== attempt.current || !dialog.current?.open) return;
    dialog.current.close();
    setNotice({ message: "Application submitted" });
  };

  return (
    <>
      <Button ref={applyButton} className={styles.apply} onClick={openDialog}>
        Apply to this role
      </Button>

      <dialog
        ref={dialog}
        className={styles.dialog}
        onClose={onClose}
        aria-labelledby="apply-title"
        aria-describedby="apply-explanation"
      >
        <div className={styles.dialogHeader}>
          <h2 id="apply-title">Apply for {title}</h2>
          <Button
            variant="secondary"
            className={styles.close}
            aria-label="Close application"
            onClick={() => dialog.current?.close()}
          >
            <Icon name="close" />
          </Button>
        </div>
        <p id="apply-explanation" className={styles.explanation}>
          Your details are processed in this browser only.
        </p>
        <form
          className={styles.applyForm}
          noValidate
          onSubmit={(event) => {
            void handleSubmit(submitApplication)(event);
          }}
        >
          <FormField id="apply-name" label="Full name" error={errors.name?.message}>
            <input
              className={form.control}
              autoComplete="name"
              maxLength={120}
              required
              {...register("name")}
              {...fieldAttributes("apply-name", errors.name?.message)}
            />
          </FormField>
          <FormField id="apply-email" label="Email address" error={errors.email?.message}>
            <input
              className={form.control}
              type="email"
              autoComplete="email"
              required
              {...register("email")}
              {...fieldAttributes("apply-email", errors.email?.message)}
            />
          </FormField>
          <FormField id="apply-note" label="Note (optional)" error={errors.note?.message}>
            <textarea
              className={form.control}
              rows={3}
              maxLength={1000}
              {...register("note")}
              {...fieldAttributes("apply-note", errors.note?.message)}
            />
          </FormField>
          <div className={styles.dialogActions}>
            <Button variant="secondary" onClick={() => dialog.current?.close()}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting…" : "Submit application"}
            </Button>
          </div>
        </form>
      </dialog>

      <div className={notice ? styles.toast : ui.srOnly}>
        <div className={styles.toastMessage} role="status" aria-live="polite">
          {notice && (
            <>
              <Icon name="check" />
              <span>{notice.message}</span>
            </>
          )}
        </div>
        {notice && (
          <button
            className={styles.dismiss}
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotice(null)}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
    </>
  );
}
