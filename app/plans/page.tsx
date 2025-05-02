"use client"

import { useEffect } from "react"
import { PlanList } from "@/components/plans/plan-list"
import { PageHeader } from "@/components/layout/page-header"
import { PageContainer } from "@/components/layout/page-container"
import { useLanguage } from "@/contexts/LanguageContext"
import { usePlanStore } from "@/store/planStore"

export default function PlansPage() {
  const { t } = useLanguage()
  const { getAvailablePlans } = usePlanStore()

  useEffect(() => {
    getAvailablePlans()
  }, [getAvailablePlans])

  return (
    <PageContainer>
      <PageHeader title={t("plans.title")} description={t("plans.description")} />
      <PlanList />
    </PageContainer>
  )
}
