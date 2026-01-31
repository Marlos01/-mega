"use client"

import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { type LucideIcon } from "lucide-react"
import Link from "next/link"

interface FolderCardProps {
  title: string
  description: string
  icon: LucideIcon
  href: string
  color: string
  count?: number
}

export function FolderCard({
  title,
  description,
  icon: Icon,
  href,
  color,
  count,
}: FolderCardProps) {
  return (
    <Link href={href}>
      <Card className="group cursor-pointer border-0 shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                "flex h-14 w-14 shrink-0 items-center justify-center rounded-lg transition-transform group-hover:scale-110",
                color
              )}
            >
              <Icon className="h-7 w-7 text-primary-foreground" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">{title}</h3>
                {count !== undefined && (
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                    {count}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
