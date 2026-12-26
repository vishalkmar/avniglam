import { ArrowRight, FileSearch } from "lucide-react";

import { SearchLauncher } from "@/components/site/SearchLauncher";
import { Button } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Layout";
import Link from "@/components/ui/SmartLink";
import { IconBox } from "@/components/ui/Static";
import { getMenu } from "@/lib/site-data";
import { getT } from "@/lib/texts/server";

/** 404 body: search plus the service groups. Used inside and outside the site layout. */
export async function NotFoundContent({ showSearch = true, showGroups = true } = {}) {
  const [families, t] = await Promise.all([getMenu("MEGA"), getT()]);
  return (
    <Section tone="surface">
      <Container className="flex flex-col gap-10">
        <div className="flex max-w-2xl flex-col items-start gap-5">
          <IconBox icon={FileSearch} size="lg" />
          <p className="text-eyebrow">
            <span aria-hidden="true" className="inline-block size-1.5 rounded-full bg-accent" />
            {t("404.eyebrow")}
          </p>
          <h1 className="text-display">{t("404.title")}</h1>
          <p className="text-lead">{t("404.text")}</p>
          {showSearch ? <SearchLauncher /> : null}
          <div className="flex flex-wrap gap-3">
            <Button href="/">{t("btn.home")}</Button>
            <Button href="/contact" variant="secondary">
              {t("btn.contactUs")}
            </Button>
          </div>
        </div>
        {showGroups && families.length ? (
          <div className="flex flex-col gap-4">
            <h2 className="text-h3">{t("404.groups")}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {families.map((f) => (
                <li key={f.id}>
                  <Link
                    href={f.href}
                    className="flex lift items-center justify-between gap-3 surface-card px-5 py-4 font-semibold text-primary"
                  >
                    {f.label}
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Container>
    </Section>
  );
}
