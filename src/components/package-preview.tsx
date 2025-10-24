"use client"

import { useRef } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Download, Printer, MapPin, Briefcase, Package, Gift } from "lucide-react"

interface PackagePreviewProps {
  packageData: any
  onClose: () => void
  onEdit: () => void
}

export function PackagePreview({ packageData, onClose, onEdit }: PackagePreviewProps) {
  const totalPackage = packageData.costPerPerson * packageData.numberOfPeople
  const previewRef = useRef<HTMLDivElement>(null)

  const getDisplayValue = (value: any): string => {
    if (!value) return ""
    if (typeof value === "string") return value
    if (typeof value === "object" && value.name) return value.name
    return String(value)
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = async () => {
    try {
      const jsPDF = (await import("jspdf")).default;
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 20;
      const contentWidth = pageWidth - 2 * margin;
      let yPosition = margin;

      // Helpers seguros
      const toStr = (v: any) => String(v ?? "");
      const toNum = (v: any, def = 0) => {
        const n = Number(v);
        return Number.isFinite(n) ? n : def;
      };

      const addText = (
        text: any,
        size: number,
        isBold = false,
        align: "left" | "center" | "right" = "left"
      ) => {
        pdf.setFontSize(size);
        pdf.setFont("helvetica", isBold ? "bold" : "normal");
        const s = toStr(text); // <-- evita undefined/null

        if (align === "center") {
          pdf.text(s, pageWidth / 2, yPosition, { align: "center" });
        } else if (align === "right") {
          pdf.text(s, pageWidth - margin, yPosition, { align: "right" });
        } else {
          pdf.text(s, margin, yPosition);
        }
      };

      const addLine = () => {
        pdf.setDrawColor(229, 229, 229);
        pdf.line(margin, yPosition, pageWidth - margin, yPosition);
      };

      const checkPageBreak = (requiredSpace: number) => {
        if (yPosition + requiredSpace > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
        }
      };

      // Normalizaciones
      const services = Array.isArray(packageData?.services) ? packageData.services : [];
      const products = Array.isArray(packageData?.products) ? packageData.products : [];
      const gifts = packageData?.includesGift
        ? (Array.isArray(packageData?.gift) ? packageData.gift : (packageData?.gift ? [packageData.gift] : []))
        : [];

      const costPerPerson = toNum(packageData?.costPerPerson, 0);
      const numberOfPeople = toNum(packageData?.numberOfPeople, 0);
      const totalPackage = costPerPerson * numberOfPeople;

      // Header
      pdf.setFillColor(245, 245, 245);
      pdf.rect(margin, yPosition, contentWidth, 25, "F");
      yPosition += 10;
      addText("PROFORMA DE PAQUETE", 20, true, "center");
      yPosition += 8;
      addText(`Documento N° ${toStr(packageData?.id)}`, 10, false, "center");
      yPosition += 5;
      addText(`Fecha: ${new Date().toLocaleDateString("es-ES")}`, 9, false, "center");
      yPosition += 15;

      // Información del paquete
      addText("INFORMACIÓN DEL PAQUETE", 14, true);
      yPosition += 8; addLine(); yPosition += 8;
      addText(`Nombre: ${toStr(packageData?.name)}`, 11, true);
      yPosition += 6;
      addText(`Tipo de evento: ${toStr(packageData?.eventType)}`, 10);
      yPosition += 6;
      addText(`Descripción: ${toStr(packageData?.description)}`, 10);
      yPosition += 12;

      // Lugar
      // if (packageData?.location) {
      //   checkPageBreak(40);
      //   addText("LUGAR DEL EVENTO", 14, true);
      //   yPosition += 8; addLine(); yPosition += 8;
      //   addText(toStr(packageData.location.name), 11, true);
      //   yPosition += 6;
      //   addText(toStr(packageData.location.address), 10);
      //   yPosition += 6;
      //   addText(`Capacidad: ${numberOfPeople} personas`, 10);
      //   yPosition += 12;
      // }

      // Servicios
      checkPageBreak(40);
      addText("SERVICIOS INCLUIDOS", 14, true);
      yPosition += 8; addLine(); yPosition += 8;

      services.forEach((service: any, index: number) => {
        checkPageBreak(15);
        addText(`${index + 1}. ${toStr(service?.name)}`, 10, true);
        yPosition += 5;
        const cat = (service?.category?.name ?? service?.category ?? "");
        const price = toNum(service?.price, 0).toFixed(2);
        addText(`   ${toStr(cat)} - S/ ${price}`, 9);
        yPosition += 7;
      });
      yPosition += 5;

      // Productos
      checkPageBreak(40);
      addText("PRODUCTOS INCLUIDOS", 14, true);
      yPosition += 8; addLine(); yPosition += 8;

      products.forEach((product: any, index: number) => {
        checkPageBreak(10);
        const cat = (product?.category?.name ?? product?.category ?? "");
        addText(`${index + 1}. ${toStr(product?.name)} (${toStr(cat)})`, 10);
        yPosition += 6;
      });
      yPosition += 8;

      // Regalos (como lista)
      if (gifts.length) {
        checkPageBreak(30);
        addText("REGALOS INCLUIDOS", 14, true);
        yPosition += 8; addLine(); yPosition += 8;

        gifts.forEach((g: any, idx: number) => {
          checkPageBreak(12);
          addText(`${idx + 1}. ${toStr(g?.name)}`, 11, true);
          yPosition += 6;
          if (g?.description) {
            addText(toStr(g.description), 10);
            yPosition += 6;
          }
        });
        yPosition += 6;
      }

      // Resumen de costos
      checkPageBreak(50);
      addText("RESUMEN DE COSTOS", 14, true);
      yPosition += 8; addLine(); yPosition += 10;

      addText(`Costo por persona:`, 10);
      addText(`S/ ${costPerPerson.toFixed(2)}`, 10, false, "right");
      yPosition += 7;

      addText(`Cantidad de personas:`, 10);
      addText(`${numberOfPeople}`, 10, false, "right");
      yPosition += 10;

      pdf.setFillColor(23, 23, 23);
      pdf.rect(margin, yPosition - 5, contentWidth, 12, "F");
      pdf.setTextColor(255, 255, 255);
      yPosition += 3;
      addText("TOTAL DEL PAQUETE:", 12, true);
      addText(`S/ ${totalPackage.toFixed(2)}`, 14, true, "right");
      pdf.setTextColor(0, 0, 0);
      yPosition += 15;

      // Footer
      checkPageBreak(20);
      yPosition += 5; addLine(); yPosition += 8;
      addText("Este documento es una proforma y no constituye un contrato vinculante.", 8, false, "center");
      yPosition += 5;
      addText("Los precios y disponibilidad están sujetos a confirmación final.", 8, false, "center");

      pdf.save(`proforma-paquete-${toStr(packageData?.id) || "s/n"}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Hubo un error al generar el PDF. Por favor, usa la opción de imprimir.");
    }
  };


  const styles = {
    documentHeader: {
      marginBottom: "2.5rem",
      borderBottom: "2px solid #e5e5e5",
      paddingBottom: "1.5rem",
      textAlign: "center" as const,
    },
    headerBadge: {
      display: "inline-block",
      borderRadius: "0.5rem",
      backgroundColor: "#f5f5f5",
      padding: "0.5rem 1.5rem",
      marginBottom: "1rem",
    },
    title: {
      fontSize: "1.875rem",
      fontWeight: "bold",
      letterSpacing: "-0.025em",
      color: "#171717",
    },
    subtitle: {
      fontSize: "0.875rem",
      fontWeight: "500",
      color: "#737373",
      marginTop: "1rem",
    },
    sectionHeader: {
      marginBottom: "1rem",
      display: "flex",
      alignItems: "center",
      gap: "0.5rem",
      borderLeft: "4px solid #171717",
      paddingLeft: "0.75rem",
    },
    sectionTitle: {
      fontSize: "1.25rem",
      fontWeight: "bold",
      color: "#171717",
    },
    infoCard: {
      borderRadius: "0.5rem",
      border: "1px solid #e5e5e5",
      backgroundColor: "#fafafa",
      padding: "1.5rem",
    },
    label: {
      fontSize: "0.75rem",
      fontWeight: "600",
      textTransform: "uppercase" as const,
      letterSpacing: "0.05em",
      color: "#737373",
    },
    value: {
      marginTop: "0.5rem",
      fontSize: "1.125rem",
      fontWeight: "600",
      color: "#171717",
    },
    itemCard: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      borderRadius: "0.5rem",
      border: "1px solid #e5e5e5",
      backgroundColor: "#ffffff",
      padding: "1rem",
      boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    },
    badge: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: "2.5rem",
      width: "2.5rem",
      borderRadius: "9999px",
      backgroundColor: "#171717",
      fontSize: "0.875rem",
      fontWeight: "bold",
      color: "#ffffff",
    },
    giftCard: {
      borderRadius: "0.5rem",
      border: "2px dashed #d4d4d4",
      backgroundColor: "#fafafa",
      padding: "1.5rem",
    },
    summaryCard: {
      borderRadius: "0.75rem",
      border: "2px solid #e5e5e5",
      backgroundColor: "#fafafa",
      padding: "2rem",
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
    },
    totalRow: {
      marginTop: "1.5rem",
      display: "flex",
      justifyContent: "space-between",
      borderRadius: "0.5rem",
      backgroundColor: "#171717",
      padding: "1rem",
    },
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onClose}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver
        </Button>
        <div className="flex gap-3">
          {/* <Button variant="outline" onClick={onEdit}>
            Editar
          </Button> */}

          <Button onClick={handleDownloadPDF}>
            <Download className="mr-2 h-4 w-4" />
            Descargar PDF
          </Button>
        </div>
      </div>

      {/* Preview Document */}
      <Card className="mx-auto max-w-4xl shadow-lg print:shadow-none">
        <CardContent className="p-12 print:p-8" ref={previewRef}>
          {/* Document Header */}
          <div style={styles.documentHeader}>
            <div style={styles.headerBadge}>
              <h1 style={styles.title}>PROFORMA DE PAQUETE</h1>
            </div>
            <div style={styles.subtitle}>
              <p style={{ marginBottom: "0.25rem" }}>Documento N° {packageData.id}</p>
              <p style={{ fontSize: "0.875rem", color: "#a3a3a3" }}>
                Fecha de emisión:{" "}
                {new Date().toLocaleDateString("es-ES", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Package Information */}
          <div style={{ marginBottom: "2.5rem" }}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>Información del Paquete</h2>
            </div>
            <div style={styles.infoCard}>
              <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(2, 1fr)" }}>
                <div>
                  <p style={styles.label}>Nombre del paquete</p>
                  <p style={styles.value}>{packageData.name}</p>
                </div>
                <div>
                  <p style={styles.label}>Tipo de evento</p>
                  <p style={styles.value}>{packageData.eventType}</p>
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <p style={styles.label}>Descripción</p>
                  <p style={{ ...styles.value, lineHeight: "1.625" }}>{packageData.description}</p>
                </div>
              </div>
            </div>
          </div>

          <Separator style={{ margin: "2.5rem 0", backgroundColor: "#e5e5e5" }} />


          {/* Services */}
          <div style={{ marginBottom: "2.5rem" }}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>Servicios incluidos</h2>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {packageData.services.map((service: any, index: number) => (
                <div key={service.id} style={styles.itemCard}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={styles.badge}>{index + 1}</div>
                    <div>
                      <p style={{ fontWeight: "600", color: "#171717" }}>{service.name}</p>
                      <p style={{ fontSize: "0.875rem", color: "#737373" }}>{getDisplayValue(service.category)}</p>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontSize: "1.125rem", fontWeight: "bold", color: "#171717" }}>
                      S/ {service.price.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Products */}
          <div style={{ marginBottom: "2.5rem" }}>
            <div style={styles.sectionHeader}>
              <h2 style={styles.sectionTitle}>Productos incluidos</h2>
            </div>
            <div style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(2, 1fr)" }}>
              {packageData.products.map((product: any, index: number) => (
                <div
                  key={product.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #e5e5e5",
                    backgroundColor: "#ffffff",
                    padding: "1rem",
                    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "2rem",
                      width: "2rem",
                      borderRadius: "9999px",
                      backgroundColor: "#f5f5f5",
                      fontSize: "0.75rem",
                      fontWeight: "bold",
                      color: "#171717",
                    }}
                  >
                    {index + 1}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ fontSize: "0.875rem", fontWeight: "600", color: "#171717" }}>{product.name}</p>
                    <p style={{ fontSize: "0.75rem", color: "#737373" }}>{getDisplayValue(product.category)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gift */}
          {packageData.includesGift && packageData.gift && (
            <div style={{ marginBottom: "2.5rem" }}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>Regalo incluido</h2>
              </div>
              <div style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(2, 1fr)" }}>
                {packageData.gift.map((product: any, index: number) => (
                  <div
                    key={product.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      borderRadius: "0.5rem",
                      border: "1px solid #e5e5e5",
                      backgroundColor: "#ffffff",
                      padding: "1rem",
                      boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        height: "2rem",
                        width: "2rem",
                        borderRadius: "9999px",
                        backgroundColor: "#f5f5f5",
                        fontSize: "0.75rem",
                        fontWeight: "bold",
                        color: "#171717",
                      }}
                    >
                      {index + 1}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p style={{ fontSize: "0.875rem", fontWeight: "600", color: "#171717" }}>{product.name}</p>
                      <p style={{ fontSize: "0.75rem", color: "#737373" }}>{getDisplayValue(product.category)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Separator style={{ margin: "2.5rem 0", backgroundColor: "#e5e5e5" }} />

          {/* Pricing Summary */}
          <div style={styles.summaryCard}>
            <h2
              style={{
                marginBottom: "1.5rem",
                textAlign: "center",
                fontSize: "1.5rem",
                fontWeight: "bold",
                color: "#171717",
              }}
            >
              Resumen de Costos
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderBottom: "1px solid #e5e5e5",
                  paddingBottom: "0.75rem",
                }}
              >
                <span style={{ fontSize: "1rem", color: "#737373" }}>Costo por persona</span>
                <span style={{ fontSize: "1.125rem", fontWeight: "600", color: "#171717" }}>
                  S/ {packageData.costPerPerson.toFixed(2)}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderBottom: "1px solid #e5e5e5",
                  paddingBottom: "0.75rem",
                }}
              >
                <span style={{ fontSize: "1rem", color: "#737373" }}>Cantidad de personas</span>
                <span style={{ fontSize: "1.125rem", fontWeight: "600", color: "#171717" }}>
                  {packageData.numberOfPeople}
                </span>
              </div>
              <div style={styles.totalRow}>
                <span style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#ffffff" }}>Total del Paquete</span>
                <span style={{ fontSize: "1.875rem", fontWeight: "bold", color: "#ffffff" }}>
                  S/ {totalPackage.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div
            style={{
              marginTop: "3rem",
              borderTop: "2px solid #e5e5e5",
              paddingTop: "1.5rem",
              textAlign: "center",
            }}
          >
            <p style={{ fontSize: "0.875rem", fontWeight: "500", color: "#737373", marginBottom: "0.5rem" }}>
              Este documento es una proforma y no constituye un contrato vinculante.
            </p>
            <p style={{ fontSize: "0.75rem", color: "#a3a3a3", marginBottom: "1rem" }}>
              Los precios y disponibilidad están sujetos a confirmación final.
            </p>
            <p style={{ fontSize: "0.75rem", color: "#a3a3a3" }}>Generado el {new Date().toLocaleString("es-ES")}</p>
          </div>
        </CardContent>
      </Card>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:shadow-none,
          .print\\:shadow-none * {
            visibility: visible;
          }
          .print\\:shadow-none {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          button {
            display: none !important;
          }
          @page {
            margin: 1cm;
          }
        }
      `}</style>
    </div>
  )
}
