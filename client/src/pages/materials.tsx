import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Material } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import Footer from "@/components/sections/footer";
import { useTranslation } from "react-i18next";
import {
  MATERIAL_CATEGORY_IDS,
  materialMatchesCategoryFilter,
  type MaterialCategoryId,
} from "@/lib/materialFilter";

export default function Materials() {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState<MaterialCategoryId | null>(null);

  const categories = MATERIAL_CATEGORY_IDS.map((id) => ({
    id,
    label: t(`materials.categoryNames.${id}`),
  }));

  // Fetch materials from /api/materials
  const { data: materials, isLoading } = useQuery<Material[]>({
    queryKey: ["/api/materials"],
    queryFn: async () => {
      const res = await fetch("/api/materials");
      if (!res.ok) {
        throw new Error("Failed to fetch materials");
      }
      return res.json() as Promise<Material[]>;
    },
  });

  // Filter materials by the selected category
  const filteredMaterials = selectedCategory
    ? materials?.filter((m) => materialMatchesCategoryFilter(m.type, selectedCategory))
    : [];
  const selectedCategoryLabel = categories.find((c) => c.id === selectedCategory)?.label ?? "";

  return (
    <>
      <div className="container mx-auto px-4 py-16">
        <div className="flex gap-8">
          {/* Sidebar with categories */}
          <aside className="w-64 hidden lg:block">
            <Card>
              <CardHeader>
                <CardTitle>{t("materials.categories")}</CardTitle>
              </CardHeader>
              <ScrollArea className="h-[400px]">
                <div className="p-4">
                  <ul className="space-y-2">
                    {categories.map((cat) => (
                      <li
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={
                          "text-sm cursor-pointer " +
                          (selectedCategory === cat.id
                            ? "text-primary font-medium"
                            : "hover:text-primary")
                        }
                      >
                        {cat.label}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollArea>
            </Card>
          </aside>

          {/* Main content area */}
          <main className="flex-1">
            <h1 className="text-3xl font-bold mb-8">{t("materials.title")}</h1>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 bg-gray-100 animate-pulse rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {!selectedCategory && (
                  <p className="text-gray-500">{t("materials.selectPrompt")}</p>
                )}

                {selectedCategory && filteredMaterials?.length === 0 && (
                  <p className="text-gray-500">
                    {t("materials.noResults", { category: selectedCategoryLabel })}
                  </p>
                )}

                {selectedCategory &&
                  filteredMaterials?.map((material) => (
                    <Card key={material.id}>
                      <CardHeader>
                        <CardTitle>{material.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          {material.description}
                        </p>
                        {/* Link to PDF */}
                        <a
                          href={`/files/${material.title}.pdf`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline mt-2 inline-block"
                        >
                          {t("materials.downloadPdf")}
                        </a>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Footer appears at the bottom */}
      <Footer />
    </>
  );
}
