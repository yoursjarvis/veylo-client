import type {
  SidebarNavGroup,
  SidebarNavItem,
} from "@/components/layout/app-shared"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

function NavGroupItem({
  item,
  pathname,
}: {
  item: SidebarNavItem
  pathname: string
}) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const currentPathname = mounted ? pathname : ""

  const isActive = !!(
    (item.path && currentPathname.startsWith(item.path)) ||
    item.subItems?.some(
      (sub: SidebarNavItem) => sub.path && currentPathname.startsWith(sub.path)
    )
  )
  const [isOpen, setIsOpen] = useState<boolean>(false)

  useEffect(() => {
    if (mounted) {
      setIsOpen(isActive)
    }
  }, [isActive, mounted])

  return (
    <Collapsible
      className="group/collapsible"
      open={isOpen}
      onOpenChange={setIsOpen}
      key={item.title}
      render={<SidebarMenuItem />}
    >
      {item.subItems?.length ? (
        <>
          <CollapsibleTrigger
            render={
              <SidebarMenuButton isActive={isActive} tooltip={item.title} />
            }
          >
            {item.icon}
            <span className="flex-1">{item.title}</span>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              strokeWidth={2}
              className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.subItems?.map((subItem: SidebarNavItem) => {
                const isSubActive = !!(
                  subItem.path && pathname.startsWith(subItem.path)
                )

                return (
                  <SidebarMenuSubItem key={subItem.title}>
                    <SidebarMenuSubButton
                      isActive={isSubActive}
                      render={<Link href={subItem.path || "#"} />}
                    >
                      {subItem.icon}
                      <span className="flex-1">{subItem.title}</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                )
              })}
            </SidebarMenuSub>
          </CollapsibleContent>
        </>
      ) : (
        <SidebarMenuButton
          isActive={isActive}
          tooltip={item.title}
          render={<Link href={item.path || "#"} />}
        >
          {item.icon}
          <span className="flex-1">{item.title}</span>
        </SidebarMenuButton>
      )}
    </Collapsible>
  )
}

export function NavGroup({ label, items }: SidebarNavGroup) {
  const pathname = usePathname()

  return (
    <SidebarGroup>
      {label && (
        <SidebarGroupLabel className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {label}
        </SidebarGroupLabel>
      )}
      <SidebarMenu>
        {items.map((item) => (
          <NavGroupItem key={item.title} item={item} pathname={pathname} />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
