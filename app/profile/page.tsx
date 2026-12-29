"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Download, ExternalLink, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { useSession, updateUser } from "@/lib/auth/auth-client";
import { getInitials } from "@/lib/utils";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { FormError } from "@/components/form-error";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import coverImage from "@/public/photos/profile-cover.webp";
import { MAX_AVATAR_BYTES, MAX_CV_BYTES, uploadToCloudinary } from "@/lib/uploads";
import {
  createAvatarUploadAction,
  createCVUploadAction,
  saveAvatarAction,
  saveCVAction,
  deleteCVAction,
  getCVAction,
} from "./actions";

const JOB_SITES = [
  {
    name: "LinkedIn Jobs",
    description: "Job listings and professional networking",
    url: "https://www.linkedin.com/jobs",
  },
  {
    name: "Wellfound",
    description: "Startup and tech jobs",
    url: "https://wellfound.com/jobs",
  },
  {
    name: "Indeed",
    description: "General job search",
    url: "https://www.indeed.com",
  },
  {
    name: "Remote OK",
    description: "Remote jobs worldwide",
    url: "https://remoteok.com",
  },
];

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [cvFile, setCvFile] = useState<{
    name: string;
    size: string;
    uploadedAt: string;
  } | null>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const email = session?.user.email ?? "";
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [isLoadingCv, setIsLoadingCv] = useState(true);
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const [isDeletingCv, setIsDeletingCv] = useState(false);
  const [isConfirmingCvDelete, setIsConfirmingCvDelete] = useState(false);

  const [avatarError, setAvatarError] = useState("");
  const [nameError, setNameError] = useState("");
  const [cvError, setCvError] = useState("");
  const [cvDeleteError, setCvDeleteError] = useState("");

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push("/sign-in");
    }
  }, [session, isPending, router]);

  // Fill in the form once the session has loaded.
  if (session?.user && session.user.id !== loadedUserId) {
    setLoadedUserId(session.user.id);
    setName(session.user.name || "");
    setAvatarUrl(session.user.image || null);
  }

  useEffect(() => {
    async function loadCV() {
      setIsLoadingCv(true);
      const cv = await getCVAction();
      if (cv) {
        setCvFile(cv);
      }
      setIsLoadingCv(false);
    }
    if (session?.user) {
      loadCV();
    }
  }, [session]);

  if (isPending) {
    return (
      <main id="main" className="flex flex-1 items-center justify-center py-24">
        <Loader2
          aria-label="Loading your profile"
          className="size-6 animate-spin text-primary"
        />
      </main>
    );
  }

  // Upload Avatar to Cloudinary
  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("Choose an image under 5 MB.");
      return;
    }

    setAvatarError("");
    setIsUploadingAvatar(true);

    try {
      const signed = await createAvatarUploadAction({ size: file.size });
      if (!signed.success) {
        setAvatarError(signed.error);
        return;
      }

      const publicId = await uploadToCloudinary(file, signed.upload);
      const saved = await saveAvatarAction(publicId);
      if (!saved.success) {
        setAvatarError(saved.error);
        return;
      }

      setAvatarUrl(saved.url);
      await updateUser({ image: saved.url });
    } catch (error) {
      console.error(error);
      setAvatarError("We couldn't upload your photo. Please try again.");
    } finally {
      setIsUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  }
  

  // Update Name
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    setIsSaving(true);
    setSaveSuccess(false);
    setNameError("");

    const { error } = await updateUser({ name: trimmedName });

    setIsSaving(false);
    if (error) {
      console.error(error);
      setNameError("We couldn't save your name. Please try again.");
      return;
    }

    setName(trimmedName);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  }

  // Upload CV to Cloudinary
  async function handleCvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_CV_BYTES) {
      setCvError("Choose a file under 10 MB.");
      return;
    }

    setCvError("");
    setIsUploadingCv(true);

    try {
      const signed = await createCVUploadAction({
        name: file.name,
        size: file.size,
      });
      if (!signed.success) {
        setCvError(signed.error);
        return;
      }

      const publicId = await uploadToCloudinary(file, signed.upload);
      const saved = await saveCVAction(publicId, file.name);
      if (!saved.success) {
        setCvError(saved.error);
        return;
      }

      setCvFile(saved.cv);
    } catch (error) {
      console.error(error);
      setCvError("We couldn't upload your CV. Please try again.");
    } finally {
      setIsUploadingCv(false);
      if (cvInputRef.current) cvInputRef.current.value = "";
    }
  }

  // Delete CV
  async function handleDeleteCv() {
    setCvDeleteError("");
    setIsDeletingCv(true);
    const res = await deleteCVAction();

    if (res.success) {
      setCvFile(null);
      setIsConfirmingCvDelete(false);
    } else {
      setCvDeleteError("We couldn't delete your CV. Please try again.");
    }

    setIsDeletingCv(false);
  }

  return (
    <main id="main" className="page-container flex-1 py-6 sm:py-8">
      <Image
        src={coverImage}
        alt=""
        loading="eager"
        placeholder="blur"
        sizes="(max-width: 1152px) 100vw, 1088px"
        className="h-36 w-full rounded-3xl object-cover sm:h-56"
      />
      <div className="flex flex-col gap-4 px-2 sm:flex-row sm:items-end sm:gap-6 sm:px-8">
        <Avatar className="-mt-14 size-28 overflow-hidden border-4 border-background bg-background sm:size-32">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt="Your profile photo"
              className="size-full rounded-full object-cover"
            />
          ) : (
            <AvatarFallback className="bg-primary-tint text-4xl font-medium text-primary-hover">
              {getInitials(name)}
            </AvatarFallback>
          )}
        </Avatar>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-semibold tracking-tighter wrap-break-word sm:text-4xl">
            {session?.user.name || "Profile"}
          </h1>
          <p className="mt-1 truncate text-muted-foreground">{email}</p>
        </div>
        <div className="sm:text-right">
          <Button
            variant="outline"
            onClick={() => avatarInputRef.current?.click()}
            disabled={isUploadingAvatar}
          >
            {isUploadingAvatar && <Loader2 className="animate-spin" />}
            {isUploadingAvatar ? "Uploading..." : "Change photo"}
          </Button>
          <p className="mt-1.5 text-sm text-muted-foreground">
            PNG, JPG, or WebP, up to 5 MB
          </p>
        </div>
        <input
          ref={avatarInputRef}
          type="file"
          accept="image/png, image/jpeg, image/webp"
          onChange={handleAvatarChange}
          aria-label="Profile photo"
          className="hidden"
        />
      </div>
      {avatarError && (
        <div className="mt-4">
          <FormError>{avatarError}</FormError>
        </div>
      )}

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="account-heading"
          className="rounded-2xl border bg-card p-6 sm:p-8"
        >
          <h2 id="account-heading" className="text-xl font-semibold tracking-tight">
            Account
          </h2>

          <form onSubmit={handleSave} className="mt-5 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                disabled
                aria-describedby="email-hint"
              />
              <p id="email-hint" className="text-sm text-muted-foreground">
                Your email can&apos;t be changed.
              </p>
            </div>

            {nameError && <FormError>{nameError}</FormError>}

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="animate-spin" />}
                {isSaving ? "Saving..." : "Save changes"}
              </Button>
              <p role="status" className="text-sm text-muted-foreground">
                {saveSuccess && "Saved"}
              </p>
            </div>
          </form>
        </section>

        <section
          aria-labelledby="cv-heading"
          className="rounded-2xl border bg-card p-6 sm:p-8"
        >
          <h2 id="cv-heading" className="text-xl font-semibold tracking-tight">
            CV
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Keep your latest CV here so it&apos;s easy to find.
          </p>

          <div className="mt-5">
            {isLoadingCv || isUploadingCv ? (
              <div
                role="status"
                className="flex h-36 flex-col items-center justify-center gap-2 rounded-lg border bg-muted text-sm text-muted-foreground"
              >
                <Loader2 className="size-5 animate-spin text-primary" />
                {isUploadingCv ? "Uploading..." : "Loading..."}
              </div>
            ) : cvFile ? (
              <>
                <div className="flex items-center gap-3 rounded-lg border bg-muted p-4">
                  <FileText
                    aria-hidden="true"
                    className="size-5 shrink-0 text-primary"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {cvFile.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {cvFile.size}, uploaded {cvFile.uploadedAt.toLowerCase()}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href="/api/cv"
                    className={buttonVariants({ size: "sm" })}
                  >
                    <Download />
                    Download
                  </a>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => cvInputRef.current?.click()}
                  >
                    <Upload />
                    Replace
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsConfirmingCvDelete(true)}
                    className="text-destructive hover:bg-destructive/5 hover:text-destructive"
                  >
                    <Trash2 />
                    Delete
                  </Button>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => cvInputRef.current?.click()}
                className="flex h-36 w-full flex-col items-center justify-center rounded-lg border border-dashed border-input text-center transition-colors hover:border-primary hover:bg-primary-tint"
              >
                <Upload aria-hidden="true" className="size-5 text-primary" />
                <span className="mt-2 text-sm font-medium">Upload your CV</span>
                <span className="text-sm text-muted-foreground">
                  PDF or Word, up to 10 MB
                </span>
              </button>
            )}
            {cvError && (
              <div className="mt-4">
                <FormError>{cvError}</FormError>
              </div>
            )}
          </div>

          <input
            ref={cvInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleCvUpload}
            aria-label="CV file"
            className="hidden"
          />
        </section>
      </div>

      <section aria-labelledby="job-sites-heading" className="mt-10">
        <h2 id="job-sites-heading" className="text-xl font-semibold tracking-tight">
          Find more jobs
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {JOB_SITES.map((site) => (
            <li key={site.name}>
              <a
                href={site.url}
                target="_blank"
                rel="noreferrer"
                className="flex h-full items-start justify-between gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary"
              >
                <span>
                  <span className="block text-sm font-medium">
                    {site.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {site.description}
                  </span>
                </span>
                <ExternalLink
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <ConfirmDialog
        open={isConfirmingCvDelete}
        onOpenChange={setIsConfirmingCvDelete}
        title="Delete your CV?"
        description="The stored file will be permanently deleted."
        confirmLabel="Delete CV"
        onConfirm={handleDeleteCv}
        isPending={isDeletingCv}
        error={cvDeleteError}
      />
    </main>
  );
}