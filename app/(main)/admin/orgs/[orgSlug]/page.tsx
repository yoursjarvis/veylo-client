import { redirect } from "next/navigation"

interface AdminPageProps {
  params: Promise<{
    orgSlug: string
  }>
}

export default async function AdminOrgIndexPage({ params }: AdminPageProps) {
  const { orgSlug } = await params
  redirect(`/admin/orgs/${orgSlug}/members`)
}
