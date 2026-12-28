"use client";

import { ArrowLeft, Copy } from "lucide-react";
import Link from "next/link";
import { toast } from "react-toastify";
import { useLocale, useTranslations } from "next-intl";

const HOST = "https://localhost:8443";
const PRODUCTS_URL = `${HOST}/api/public/v1/products`;
const CARD = "min-w-0 rounded-xl border border-[#E5E7EB] bg-white p-4";
const AUTH = '-H "x-api-key: YOUR_API_KEY"';

const PRODUCT = `{
  "id": 12,
  "title": "Home jersey",
  "price": "249.00",
  "imageUrl": "/marketplace-upload/<file-name>.jpg",
  "createdAt": "2026-12-28T14:00:00.000Z"
}`;

const METHOD_COLORS: Record<string, string> = {
  GET: "bg-[#EFF6FF] text-[#0055FF]",
  POST: "bg-[#ECFDF5] text-[#047857]",
  PUT: "bg-[#FFF7ED] text-[#C2410C]",
  DELETE: "bg-[#FEF2F2] text-[#DC2626]",
};

const ENDPOINTS = [
  {
    method: "GET",
    path: "/products",
    titleKey: "endpoints.listProducts",
    textKey: "endpoints.listProductsText",
    curl: `curl -k "${PRODUCTS_URL}?cursor=20" \\
  ${AUTH}`,
    response: `{
  "data": [ ...products ],
  "nextCursor": 11
}`,
  },
  {
    method: "GET",
    path: "/products/:id",
    titleKey: "endpoints.getProduct",
    textKey: "endpoints.getProductText",
    curl: `curl -k ${PRODUCTS_URL}/12 \\
  ${AUTH}`,
    response: PRODUCT,
  },
  {
    method: "POST",
    path: "/products",
    titleKey: "endpoints.createProduct",
    textKey: "endpoints.createProductText",
    curl: `curl -k -X POST ${PRODUCTS_URL} \\
  ${AUTH} \\
  -F "title=Home jersey" \\
  -F "price=249" \\
  -F "file=@jersey.jpg"`,
    response: PRODUCT,
  },
  {
    method: "PUT",
    path: "/products/:id",
    titleKey: "endpoints.updateProduct",
    textKey: "endpoints.updateProductText",
    curl: `curl -k -X PUT ${PRODUCTS_URL}/12 \\
  ${AUTH} \\
  -F "title=Away jersey" \\
  -F "price=199"`,
    response: PRODUCT,
  },
  {
    method: "DELETE",
    path: "/products/:id",
    titleKey: "endpoints.deleteProduct",
    textKey: "endpoints.deleteProductText",
    curl: `curl -k -X DELETE ${PRODUCTS_URL}/12 \\
  ${AUTH}`,
    response: `{ "message": "The product deleted successfully" }`,
  },
];

function Code({ children }: { children: string }) {
  const t = useTranslations("ApiDocs");

  async function copy() {
    try {
      await navigator.clipboard.writeText(children);
      toast.success(t("copied"));
    } catch {
      toast.error(t("copyError"));
    }
  }

  return (
    <div className="relative">
      <pre className="overflow-x-auto rounded-lg bg-[#111111] p-4 pr-12 text-xs leading-5 text-white">
        {children}
      </pre>

      <button
        type="button"
        onClick={copy}
        aria-label={t("copyCode")}
        className="absolute right-2 top-2 cursor-pointer rounded p-2 text-[#D1D5DB] hover:bg-white/10"
      >
        <Copy className="h-4 w-4" />
      </button>
    </div>
  );
}

function Table({
  title,
  rows,
}: {
  title: string;
  rows: string[][];
}) {
  return (
    <section className={CARD}>
      <h2 className="mb-2 text-lg font-bold">{title}</h2>

      <dl className="divide-y divide-[#F3F4F6] text-sm">
        {rows.map(([name, text]) => (
          <div key={name} className="flex gap-4 py-2">
            <dt className="w-16 shrink-0 font-mono font-semibold">
              {name}
            </dt>

            <dd className="text-[#6B7280]">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function ApiDocsPage() {
  const t = useTranslations("ApiDocs");
  const locale = useLocale();
  const rtl = locale === "ar";

  const FIELDS = [
    ["title", t("fields.title")],
    ["price", t("fields.price")],
    ["file", t("fields.file")],
  ];

  const ERRORS = [
    ["400", t("errorMessages.400")],
    ["401", t("errorMessages.401")],
    ["403", t("errorMessages.403")],
    ["404", t("errorMessages.404")],
    ["413", t("errorMessages.413")],
    ["415", t("errorMessages.415")],
  ];

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className="flex flex-col gap-6 p-4 text-[#111111] lg:p-6"
    >
      <header>
        <Link
          href="/developers"
          className="mb-3 inline-flex items-center gap-2 text-sm text-[#0055FF]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("back")}
        </Link>

        <h1 className="text-2xl font-bold">{t("title")}</h1>

        <p className="text-sm text-[#6B7280]">
          {t("description")}
        </p>
      </header>

      <section className={`${CARD} flex flex-col gap-3`}>
        <h2 className="text-lg font-bold">
          {t("authentication")}
        </h2>

        <p className="text-sm text-[#6B7280]">
          {t("authDescription")}
        </p>

        <Code>
          {`curl -k ${PRODUCTS_URL} \\
  ${AUTH}`}
        </Code>
      </section>

      {ENDPOINTS.map((item) => (
        <section
          key={item.method + item.path}
          className={`${CARD} flex flex-col gap-3`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded px-2 py-1 text-xs font-bold ${METHOD_COLORS[item.method]}`}
            >
              {item.method}
            </span>

            <code className="text-sm font-semibold">
              /api/public/v1{item.path}
            </code>
          </div>

          <h2 className="text-lg font-bold">
            {t(item.titleKey)}
          </h2>

          <p className="text-sm text-[#6B7280]">
            {t(item.textKey)}
          </p>

          <Code>{item.curl}</Code>

          <p className="text-sm font-medium">
            {t("response")}
          </p>

          <Code>{item.response}</Code>
        </section>
      ))}

      <Table
        title={t("productFields")}
        rows={FIELDS}
      />

      <Table
        title={t("errors")}
        rows={ERRORS}
      />
    </div>
  );
}