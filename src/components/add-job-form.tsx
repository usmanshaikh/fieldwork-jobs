"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useController, useForm } from "react-hook-form";
import type { z } from "zod";
import { employmentTypes, jobFormSchema, type JobErrors, type NewJob } from "@/lib/job-schema";
import styles from "@/styles/forms.module.scss";
import { Button, ButtonLink } from "./button";
import { fieldAttributes, FormField } from "./form-field";
import { Icon } from "./icon";
import { TechStackField } from "./tech-stack-field";

const jobFields = [
  "title",
  "location",
  "employmentType",
  "techStack",
  "description",
  "responsibilities",
  "requirements",
] as const;
const bulletHint = "Enter one item per line. Each line becomes a bullet.";
const saveError = "Couldn’t save the job. Try again.";
const otherLocationOption = "__other_location__";

/** Manages form inputs and shows validation errors from the client or API. */
export function AddJobForm({
  techOptions,
  locationOptions,
}: {
  techOptions: string[];
  locationOptions: string[];
}) {
  const router = useRouter();
  const [useOtherLocation, setUseOtherLocation] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof jobFormSchema>, unknown, NewJob>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: {
      title: "",
      location: "",
      employmentType: "Full-time",
      techStack: [],
      description: "",
      responsibilities: "",
      requirements: "",
    },
  });
  const { field: techStack } = useController({ control, name: "techStack" });
  const { field: location } = useController({ control, name: "location" });
  const locationError = errors.location?.message;

  useEffect(() => {
    // Next.js re-runs effects when it shows a cached route again.
    reset();
    return () => setUseOtherLocation(false);
  }, [reset]);

  /** Posts the job and opens its detail page on success. */
  const submit = async (job: NewJob) => {
    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(job),
      });
      const result = (await response.json()) as { id?: number; errors?: JobErrors };

      if (response.ok && typeof result.id === "number") {
        router.push(`/jobs/${result.id}?added=1`);
        router.refresh();
        return;
      }

      const invalidFields = jobFields.filter((name) => result.errors?.[name]?.[0]);
      for (const [index, name] of invalidFields.entries()) {
        setError(
          name,
          { type: "server", message: result.errors?.[name]?.[0] },
          { shouldFocus: index === 0 },
        );
      }
      if (!invalidFields.length) setError("root", { message: saveError });
    } catch {
      setError("root", { message: saveError });
    }
  };

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit(submit)}>
      <FormField id="job-title" label="Job title" error={errors.title?.message}>
        <input
          className={styles.control}
          placeholder="e.g. Senior React Developer"
          maxLength={120}
          required
          {...register("title")}
          {...fieldAttributes("job-title", errors.title?.message)}
        />
      </FormField>
      <FormField
        id="job-location"
        label="Location"
        error={useOtherLocation ? undefined : locationError}
      >
        <span className={styles.select}>
          <select
            className={styles.control}
            required
            ref={useOtherLocation ? undefined : location.ref}
            value={useOtherLocation ? otherLocationOption : location.value}
            onBlur={location.onBlur}
            onChange={(event) => {
              const choice = event.target.value;
              const isOther = choice === otherLocationOption;
              setUseOtherLocation(isOther);
              location.onChange(isOther ? "" : choice);
            }}
            {...fieldAttributes("job-location", useOtherLocation ? undefined : locationError)}
          >
            <option value="" disabled>
              Select a location
            </option>
            <option value="Remote">Remote</option>
            {locationOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
            <option value={otherLocationOption}>Other location…</option>
          </select>
          <Icon name="down" />
        </span>
      </FormField>
      {useOtherLocation && (
        <FormField id="job-custom-location" label="City or region" error={locationError}>
          <input
            className={styles.control}
            placeholder="e.g. Leeds or Mumbai"
            maxLength={100}
            required
            {...location}
            {...fieldAttributes("job-custom-location", locationError)}
          />
        </FormField>
      )}
      <FormField
        id="job-employment-type"
        label="Employment type"
        error={errors.employmentType?.message}
      >
        <span className={styles.select}>
          <select
            className={styles.control}
            required
            {...register("employmentType")}
            {...fieldAttributes("job-employment-type", errors.employmentType?.message)}
          >
            {employmentTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
          <Icon name="down" />
        </span>
      </FormField>
      <TechStackField
        options={techOptions}
        value={techStack.value}
        inputRef={techStack.ref}
        onChange={techStack.onChange}
        onBlur={techStack.onBlur}
        error={errors.techStack?.message}
      />
      <FormField id="job-description" label="Role overview" error={errors.description?.message}>
        <textarea
          className={styles.control}
          rows={4}
          maxLength={5000}
          required
          placeholder="Introduce the role and the team."
          {...register("description")}
          {...fieldAttributes("job-description", errors.description?.message)}
        />
      </FormField>
      <FormField
        id="job-responsibilities"
        label="What you’ll do (optional)"
        error={errors.responsibilities?.message}
        hint={bulletHint}
      >
        <textarea
          className={styles.control}
          rows={3}
          placeholder="e.g. Build accessible React interfaces."
          {...register("responsibilities")}
          {...fieldAttributes("job-responsibilities", errors.responsibilities?.message, bulletHint)}
        />
      </FormField>
      <FormField
        id="job-requirements"
        label="What you’ll bring (optional)"
        error={errors.requirements?.message}
        hint={bulletHint}
      >
        <textarea
          className={styles.control}
          rows={3}
          placeholder="e.g. Experience with React and TypeScript."
          {...register("requirements")}
          {...fieldAttributes("job-requirements", errors.requirements?.message, bulletHint)}
        />
      </FormField>
      <div className={styles.formActions}>
        {errors.root?.message && (
          <p className={styles.error} role="alert">
            {errors.root.message}
          </p>
        )}
        <div className={styles.actions}>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Adding job…" : "Add job"}
          </Button>
          <ButtonLink variant="secondary" href="/">
            Cancel
          </ButtonLink>
        </div>
      </div>
    </form>
  );
}
