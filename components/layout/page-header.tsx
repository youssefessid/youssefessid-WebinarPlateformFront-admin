import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: string
  description?: string
  className?: string
  centered?: boolean
}

export function PageHeader({ title, description, className, centered = false }: PageHeaderProps) {
  return (
    <div className={cn("space-y-2", centered && "text-center", className)}>
      <h1 className={cn("text-3xl font-bold text-primary", centered && "text-center")}>{title}</h1>
      {description && <p className="text-muted-foreground">{description}</p>}
    </div>
  )
}

