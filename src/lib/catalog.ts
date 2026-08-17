export type ApiCatalogItem = {
  slug: string;
  href: string;
  title: string;
  version: string;
  summary: string;
  docsHref: string;
};

export const API_CATALOG: ApiCatalogItem[] = [
  {
    slug: "cheques",
    href: "/cheques",
    title: "Cheques denunciados",
    version: "v1.0",
    summary:
      "Consultá si un cheque fue denunciado como extraviado, sustraído o adulterado, y explorá el padrón de entidades.",
    docsHref:
      "https://www.bcra.gob.ar/archivos/Catalogo/Content/files/pdf/Cheques-v1.pdf",
  },
  {
    slug: "deudores",
    href: "/deudores",
    title: "Central de deudores",
    version: "v1.0",
    summary:
      "Informe por CUIT/CUIL/CDI: situación crediticia vigente, historial de 24 meses y cheques rechazados.",
    docsHref:
      "https://www.bcra.gob.ar/archivos/Catalogo/Content/files/pdf/central-deudores-v1.pdf",
  },
  {
    slug: "cambiarias",
    href: "/cambiarias",
    title: "Estadísticas cambiarias",
    version: "v1.0",
    summary:
      "Maestro de divisas, cotizaciones BCRA de una fecha y evolución de una moneda ISO en un rango.",
    docsHref:
      "https://www.bcra.gob.ar/archivos/Catalogo/Content/files/pdf/estadisticascambiarias-v1.pdf",
  },
  {
    slug: "variables",
    href: "/variables",
    title: "Principales variables",
    version: "v4.0",
    summary:
      "Catálogo de series monetarias, evolución por rango de fechas y metodología de cada variable.",
    docsHref:
      "https://www.bcra.gob.ar/archivos/Catalogo/Content/files/pdf/principales-variables-v4.pdf",
  },
  {
    slug: "transparencia",
    href: "/transparencia",
    title: "Régimen de transparencia",
    version: "v1.0",
    summary:
      "Productos financieros informados por las entidades: cajas de ahorro, plazos fijos, préstamos y tarjetas.",
    docsHref:
      "https://www.bcra.gob.ar/archivos/Catalogo/Content/files/pdf/regimen-transparencia-v1.pdf",
  },
];
