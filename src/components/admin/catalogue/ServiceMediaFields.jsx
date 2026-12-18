"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { AssetThumb } from "@/components/admin/media/MediaBrowser";
import { MediaPicker } from "@/components/admin/media/MediaPicker";
import { SortableList } from "@/components/admin/SortableList";
import { Button } from "@/components/ui/Button";
import { adminJson } from "@/lib/client/adminFetch";

/** Loads library assets by id once and keeps them for display (ids are what the form stores). */
function useAssets(ids) {
  const [assets, setAssets] = useState({});
  const missing = ids.filter((id) => !(id in assets));
  const key = missing.join();
  useEffect(() => {
    if (!key) return undefined;
    let live = true;
    Promise.all(
      key
        .split(",")
        .map((id) => adminJson(`/api/admin/media/${id}`).then((r) => [id, r.ok ? r.data.asset : null])),
    ).then((pairs) => {
      if (live) setAssets((a) => ({ ...a, ...Object.fromEntries(pairs) }));
    });
    return () => {
      live = false;
    };
  }, [key]);
  return [assets, (asset) => setAssets((a) => ({ ...a, [asset.id]: asset }))];
}

/** Service gallery: up to 12 images, drag to reorder. */
export function ServiceGalleryField({ value, onChange, errors, disabled }) {
  const [assets, remember] = useAssets(value);
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-label text-ink">Gallery images</legend>
      <p className="-mt-1 text-[0.8125rem] text-muted">
        Extra photos shown on the service page: real looks, before and after (with permission), the setup. Drag to reorder.
      </p>
      {value.length ? (
        <SortableList
          items={value.map((id) => ({ id, label: assets[id]?.alt || "Image" }))}
          disabled={disabled}
          onReorder={(next) => onChange(next.map((n) => n.id))}
          renderItem={(row) => {
            const a = assets[row.id];
            const index = value.indexOf(row.id);
            const err = errors[`gallery.${index}`];
            return (
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  {a ? (
                    <AssetThumb asset={a} className="aspect-[4/3] w-20 rounded" />
                  ) : (
                    <span className="aspect-[4/3] w-20 rounded bg-surface" />
                  )}
                  <p className="min-w-0 flex-1 truncate text-sm">
                    {a === null ? "Deleted image" : (a?.alt ?? "Loading…")}
                  </p>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Remove gallery image ${index + 1}`}
                    onClick={() => onChange(value.filter((id) => id !== row.id))}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
                {err ? <p className="text-[0.8125rem] text-error">{err}</p> : null}
              </div>
            );
          }}
        />
      ) : null}
      {!disabled && value.length < 12 ? (
        <MediaPicker
          key={value.length}
          label="Add a gallery image"
          folder="services"
          value={null}
          onChange={(asset) => {
            if (!asset || value.includes(asset.id)) return;
            remember(asset);
            onChange([...value, asset.id]);
          }}
        />
      ) : null}
      {errors.gallery ? <p className="text-[0.8125rem] text-error">{errors.gallery}</p> : null}
    </fieldset>
  );
}
