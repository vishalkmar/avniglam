"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";
import { useEffect } from "react";

import { useT } from "@/components/site/Texts";
import { Button } from "@/components/ui/Button";
import { IconBox } from "@/components/ui/Static";

/**
 * Public error page (Phase 9 todo 18). Header and footer stay in place; no technical details are
 * shown — only a reference code that matches the server log.
 */
export default function SiteError({ error, reset }) {
  const t = useT();
  useEffect(() => {
    console.error("site.render_error", error?.digest ?? "");
  }, [error]);

  return (
    <section className="bg-surface py-20">
      <div className="container-site flex max-w-2xl flex-col items-start gap-5">
        <IconBox icon={TriangleAlert} size="lg" />
        <h1 className="text-h2">{t("error.title")}</h1>
        <p className="text-lead">{t("error.text")}</p>
        {error?.digest ? <p className="font-data text-sm text-muted">Reference {error.digest}</p> : null}
        <div className="flex flex-wrap gap-3">
          <Button onClick={reset}>
            <RotateCcw aria-hidden="true" /> {t("error.retry")}
          </Button>
          <Button href="/" variant="secondary">
            {t("btn.home")}
          </Button>
        </div>
      </div>
    </section>
  );
}
